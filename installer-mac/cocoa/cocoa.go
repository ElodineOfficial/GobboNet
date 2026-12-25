//go:build darwin

// Package cocoa is the little of AppKit and WebKit the Installer and
// GobboNet.app need: an application with a menu and a Dock icon, and one window
// showing one page. It calls the Objective-C runtime through purego, so both
// are plain Go, cross-compiled from Linux like the rest of GobboNet, with no
// Xcode and no cgo.
//
// Everything here runs on the main thread. Main hands work to it from others.
package cocoa

import (
	"runtime"
	"sync"

	"github.com/ebitengine/purego"
	"github.com/ebitengine/purego/objc"
)

func init() { runtime.LockOSThread() } // AppKit belongs to the first thread

type point struct{ X, Y float64 }
type size struct{ W, H float64 }
type rect struct {
	Origin point
	Size   size
}

const (
	policyRegular = 0

	styleTitled         = 1 << 0
	styleClosable       = 1 << 1
	styleMiniaturizable = 1 << 2
	backingBuffered     = 2

	terminateCancel = 0
	terminateNow    = 1
	terminateLater  = 2

	keyCommand = 1 << 20
	keyOption  = 1 << 19

	activityUserInitiatedAllowingSleep = 0x00FFFFFF &^ (1 << 20)
)

// App is what the program answers.
type App struct {
	Name string
	// Menu is added to the application menu, above Hide and Quit.
	Menu []Item
	// Ready runs once the application is up.
	Ready func()
	// Reopen runs when the Dock icon is clicked with no window open.
	Reopen func()
	// Quit is asked before quitting. It returns whether to quit now; if not,
	// and later is true, the program calls ReallyQuit when it is done.
	Quit func() (now, later bool)
	// QuitWithWindow quits when the window is closed.
	QuitWithWindow bool
	// StaysAwake, when set, is why macOS must not slow this down while it has
	// no window in front (App Nap): what it runs would be slowed with it.
	StaysAwake string
}

// Item is one line of the application menu. An empty Title is a separator.
type Item struct {
	Title, Key string
	Do         func()
}

var (
	app      App
	nsApp    objc.ID
	delegate objc.ID
	actions  []func()
	items    = map[string]objc.ID{} // the menu's, by title

	mu    sync.Mutex
	queue []func()
)

func class(n string) objc.ID { return objc.ID(objc.GetClass(n)) }
func sel(n string) objc.SEL  { return objc.RegisterName(n) }

func str(s string) objc.ID {
	return class("NSString").Send(sel("stringWithUTF8String:"), s)
}

// Main runs f on the main thread, soon.
func Main(f func()) {
	mu.Lock()
	queue = append(queue, f)
	mu.Unlock()
	delegate.Send(sel("performSelectorOnMainThread:withObject:waitUntilDone:"), sel("gobboRun:"), objc.ID(0), false)
}

func drain(_ objc.ID, _ objc.SEL, _ objc.ID) {
	mu.Lock()
	todo := queue
	queue = nil
	mu.Unlock()
	for _, f := range todo {
		f()
	}
}

// Run starts the application and does not return until it quits, which ends
// the process.
func Run(a App) error {
	app = a
	for _, f := range []string{"Cocoa", "WebKit"} {
		if _, err := purego.Dlopen("/System/Library/Frameworks/"+f+".framework/"+f, purego.RTLD_GLOBAL|purego.RTLD_LAZY); err != nil {
			return err
		}
	}
	class("NSAutoreleasePool").Send(sel("alloc")).Send(sel("init"))
	nsApp = class("NSApplication").Send(sel("sharedApplication"))
	nsApp.Send(sel("setActivationPolicy:"), policyRegular)

	c, err := objc.RegisterClass("GobboDelegate", objc.GetClass("NSObject"), nil, nil, []objc.MethodDef{
		{Cmd: sel("gobboRun:"), Fn: drain},
		{Cmd: sel("gobboMenu:"), Fn: func(_ objc.ID, _ objc.SEL, item objc.ID) {
			if i := int(objc.Send[int64](item, sel("tag"))); i >= 0 && i < len(actions) && actions[i] != nil {
				actions[i]()
			}
		}},
		{Cmd: sel("applicationDidFinishLaunching:"), Fn: func(_ objc.ID, _ objc.SEL, _ objc.ID) {
			if app.Ready != nil {
				app.Ready()
			}
		}},
		{Cmd: sel("applicationShouldHandleReopen:hasVisibleWindows:"), Fn: func(_ objc.ID, _ objc.SEL, _ objc.ID, visible bool) bool {
			if app.Reopen != nil && !visible {
				app.Reopen()
			}
			return true
		}},
		{Cmd: sel("applicationShouldTerminateAfterLastWindowClosed:"), Fn: func(_ objc.ID, _ objc.SEL, _ objc.ID) bool {
			return app.QuitWithWindow
		}},
		{Cmd: sel("applicationShouldTerminate:"), Fn: func(_ objc.ID, _ objc.SEL, _ objc.ID) uint {
			if app.Quit == nil {
				return terminateNow
			}
			switch now, later := app.Quit(); {
			case now:
				return terminateNow
			case later:
				return terminateLater
			}
			return terminateCancel
		}},
	})
	if err != nil {
		return err
	}
	delegate = objc.ID(c).Send(sel("alloc")).Send(sel("init"))
	nsApp.Send(sel("setDelegate:"), delegate)
	nsApp.Send(sel("setMainMenu:"), mainMenu())
	if a.StaysAwake != "" {
		// Kept for good: it ends when it is released. The Mac itself may still
		// sleep.
		class("NSProcessInfo").Send(sel("processInfo")).Send(sel("beginActivityWithOptions:reason:"),
			uint64(activityUserInitiatedAllowingSleep), str(a.StaysAwake)).Send(sel("retain"))
	}
	nsApp.Send(sel("run"))
	return nil
}

// Quit asks the application to quit, by way of App.Quit.
func Quit() { nsApp.Send(sel("terminate:"), objc.ID(0)) }

// ReallyQuit answers a Quit that said later.
func ReallyQuit() { nsApp.Send(sel("replyToApplicationShouldTerminate:"), true) }

// Activate brings the application to the front.
func Activate() { nsApp.Send(sel("activateIgnoringOtherApps:"), true) }

// Check puts a check mark before a line of the menu, or takes it away.
func Check(title string, on bool) {
	state := 0
	if on {
		state = 1
	}
	if mi, found := items[title]; found {
		mi.Send(sel("setState:"), state)
	}
}

func newMenu(title string) objc.ID {
	return class("NSMenu").Send(sel("alloc")).Send(sel("initWithTitle:"), str(title))
}

func addItem(menu objc.ID, title, action, key string) objc.ID {
	return menu.Send(sel("addItemWithTitle:action:keyEquivalent:"), str(title), sel(action), str(key))
}

func addSeparator(menu objc.ID) {
	menu.Send(sel("addItem:"), class("NSMenuItem").Send(sel("separatorItem")))
}

func submenu(bar, menu objc.ID) {
	holder := class("NSMenuItem").Send(sel("alloc")).Send(sel("init"))
	bar.Send(sel("addItem:"), holder)
	holder.Send(sel("setSubmenu:"), menu)
}

func mainMenu() objc.ID {
	bar := newMenu("")
	m := newMenu(app.Name)
	addItem(m, "About "+app.Name, "orderFrontStandardAboutPanel:", "")
	addSeparator(m)
	for _, it := range app.Menu {
		if it.Title == "" {
			addSeparator(m)
			continue
		}
		mi := addItem(m, it.Title, "gobboMenu:", it.Key)
		mi.Send(sel("setTarget:"), delegate)
		mi.Send(sel("setTag:"), len(actions))
		actions = append(actions, it.Do)
		items[it.Title] = mi
	}
	if len(app.Menu) > 0 {
		addSeparator(m)
	}
	addItem(m, "Hide "+app.Name, "hide:", "h")
	addItem(m, "Hide Others", "hideOtherApplications:", "h").Send(sel("setKeyEquivalentModifierMask:"), uint(keyCommand|keyOption))
	addItem(m, "Show All", "unhideAllApplications:", "")
	addSeparator(m)
	addItem(m, "Quit "+app.Name, "terminate:", "q")
	submenu(bar, m)

	// Without an Edit menu, Command-V does nothing in a password box.
	e := newMenu("Edit")
	addItem(e, "Undo", "undo:", "z")
	addSeparator(e)
	addItem(e, "Cut", "cut:", "x")
	addItem(e, "Copy", "copy:", "c")
	addItem(e, "Paste", "paste:", "v")
	addItem(e, "Select All", "selectAll:", "a")
	submenu(bar, e)

	w := newMenu("Window")
	addItem(w, "Minimize", "performMiniaturize:", "m")
	addItem(w, "Close", "performClose:", "w")
	submenu(bar, w)
	return bar
}

var window objc.ID

// OpenPage opens the window on url. It stays hidden until ShowWindow, so
// nobody sees an empty one. One that is open already comes to the front.
func OpenPage(title, url string, width, height float64) {
	if window != 0 && objc.Send[bool](window, sel("isVisible")) {
		ShowWindow()
		return
	}
	r := rect{Size: size{width, height}}
	window = class("NSWindow").Send(sel("alloc")).Send(sel("initWithContentRect:styleMask:backing:defer:"),
		r, uint(styleTitled|styleClosable|styleMiniaturizable), uint(backingBuffered), false)
	window.Send(sel("setReleasedWhenClosed:"), false)
	window.Send(sel("setTitle:"), str(title))
	window.Send(sel("setAppearance:"), class("NSAppearance").Send(sel("appearanceNamed:"), str("NSAppearanceNameDarkAqua")))
	window.Send(sel("setTitlebarAppearsTransparent:"), true)
	window.Send(sel("setBackgroundColor:"), class("NSColor").Send(sel("colorWithSRGBRed:green:blue:alpha:"),
		float64(0x0D)/255, float64(0x0E)/255, float64(0x12)/255, 1.0))

	conf := class("WKWebViewConfiguration").Send(sel("alloc")).Send(sel("init"))
	view := class("WKWebView").Send(sel("alloc")).Send(sel("initWithFrame:configuration:"), r, conf)
	window.Send(sel("setContentView:"), view)
	view.Send(sel("loadRequest:"), class("NSURLRequest").Send(sel("requestWithURL:"), class("NSURL").Send(sel("URLWithString:"), str(url))))
	window.Send(sel("center"))
}

// CloseWindow closes the window.
func CloseWindow() {
	if window != 0 {
		window.Send(sel("close"))
	}
}

// ShowWindow puts the window in front.
func ShowWindow() {
	if window != 0 {
		window.Send(sel("makeKeyAndOrderFront:"), objc.ID(0))
	}
	Activate()
}
