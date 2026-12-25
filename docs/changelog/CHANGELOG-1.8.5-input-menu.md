# 1.8.5: the input bar's buttons fold into one menu

## What changed

Right of the message box there is now SEND (STOP while a reply is written)
and one button, **▲**, that opens a menu upward:

- **💡 Ideas for my next message** (as before: three ideas from your
  persona and the chat, nothing sent until SEND)
- **🎨 Make a picture**, while ComfyUI is switched on
- **🔍 Web search**, with ON or OFF beside it (still this device's switch)

The items are the same buttons as before, with the same ids and handlers,
moved into the menu, so what each does has not changed. The 📎 attach button
left of the message box stays where it is.

- **Web search stays visible.** It changes every message you send, so while
  it is on, ▲ carries a small 🔍 and tells a screen reader so. While a
  picture is being made ▲ pulses, as 🎨 did, and it is lit while the ideas
  tray is open.
- **Mods.** A mod that puts its own button right of the message box is
  offered in the menu too, with the button's own words. The community's
  ImageGen Button mod puts "🎨 ImageGen" before SEND and checks every second
  that it is still there, so the button is not moved: it stays where the
  mod put it, out of sight, and the menu's item presses it. What the mod
  writes on it ("Generating…") shows in the menu, and a button the mod
  switches off or hides is off or hidden there. With that mod on,
  GobboNet's own 🎨 item steps aside, as the button did in 1.8.4.
- **Keyboard and phones.** Enter, Space, ↑ or ↓ on ▲ opens it; ↑/↓, Home
  and End move between the items; Esc closes it and goes back to ▲; Tab or
  a click elsewhere closes it. Items are at least 44 px tall.
- **The Gobbonet Informant** and the README say where 💡, 🎨 and 🔍 are now.

## Files

- `js/33-input-menu.js` (new): the menu, its keyboard, the ▲ state, and
  mods' buttons.
- `chat.html`: the ▲ button and the menu; the three buttons inside it, each
  a menu item with its icon and words; web search is a checkbox item
  (`aria-checked`) with ON/OFF.
- `css/04-chat.css`, `css/10-responsive.css`, `css/11-panels.css`: the
  menu's look, upward, on phones and on touch screens.
- `js/11-search.js`, `js/30-inspire.js`, `js/32-pictures.js`: tell ▲ when web
  search, the ideas tray or a picture changes; the ideas tray takes the focus
  and Esc from ▲ as it did from 💡.
- `js/13-dashboard.js`: leaving a chat closes the menu.
- `default-characters.json`, `README.md`: the new places.

## Tests

- `tests/test-input-menu.mjs` (new, 51 checks): the page's markup, opening,
  moving and closing by mouse and keyboard, the focus after an item, ▲'s
  state, and a mod's button (offered, never moved, kept in step, removed).
- `tests/test-search-switch.mjs`: the switch is a checkbox item now.

Not seen in a real browser from here; `input-menu-check.js` measures the menu
on the real page (that it opens upward, fits the window and is tall enough
to tap).
