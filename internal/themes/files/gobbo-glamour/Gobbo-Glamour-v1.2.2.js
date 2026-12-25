/* ============================================================================
   GOBBO GLAMOUR - make a GobboNet theme by clicking the things you want to change   v1.2.2
   (a glamour: a spell that changes how a thing looks, not what it is)
   by Dae (DaeNight), 2026-11-02

   HOW TO INSTALL  (no tools needed; made for GobboNet 1.8.3, works on 1.8.2, 1.8, 1.7.9 and 1.7.8 too)
     1. Select this whole file (Ctrl+A) and copy it (Ctrl+C).
     2. In GobboNet: MODS panel -> under "My extensions", "+ Add script" ->
        paste -> switch My extensions on (ENABLED) -> SAVE & APPLY.
        (On 1.8 each pasted entry also has its own Enabled switch; it
        starts on. On 1.7.8 the main switch is called Extension Status.)
     3. A GLAMOUR tab appears on the right edge. Click it.
     4. While you edit, turn any other theme stylesheet OFF in the MODS
        panel; the editor starts from the stock look and the two would fight.

   YOUR FIRST TWO MINUTES
     Open the rail. Under FOUNDATION, click a STARTER (PAPER, FOREST...):
     the whole app changes. Press PICK ON SCREEN and click a chat bubble:
     it is outlined, and the rail now shows FILL, TEXT, EDGE... Change its
     FILL colour and watch it. Scroll the rail down to YOUR THEME, give it
     a NAME and press DOWNLOAD. That .css file is your theme: anyone can
     paste it into their MODS panel as a stylesheet, no editor needed.

   WHAT IT DOES
     Make your own GobboNet theme without writing any CSS. A GLAMOUR tab on
     the right edge opens a rail.

     PICK ON SCREEN, then point at anything in the app. The smallest named
     thing under the pointer lights up (a title, a description line, a
     badge, a button), with the bigger part it sits in drawn faintly around
     it. Click, and that thing is what you edit; the rail shows the chain
     it sits in (Description, in Dashboard row, in Home page cards) and you
     can step up to any of those instead. PICK ON SCREEN, the list of
     parts, the name of what you are editing and that chain stay pinned
     at the top of the rail however far down you scroll. The rail shows
     what you can do:
       FILL      its colour, or two colours as a gradient; how solid it is
       TEXT      the colour, size, spacing, CAPS, font (mono / sans / serif /
                 system / a font on this device), weight, line height, alignment,
                 a shadow, glow or outline on the letters
       EDGE      a line, dashes, cut corners, a pill; its colour, thickness
                 and roundness. STRIPE: the thicker bar down one side that
                 bubbles have: which side, its colour and thickness, or none
       GLOW      neon light in a colour, or a soft shadow
       PICTURE   drop in an image (your wallpaper, a photo, a drawing);
                 choose fill / fit / tile, and dim it so text stays readable
       SPACE     how much room inside it, and around it
       HIDE      take it off the page
       TILT      rotate it, scale it, lean it
       MOTION    pulse, breathe, float, wobble, shimmer, blink; how fast
     WHEN: NORMAL / HOVERED / PRESSED (top of the part): everything above
     can be set for the moment the pointer is on it, or it is pressed or
     the active one. While you edit HOVERED, a few copies on screen wear
     that look so you can see it.
     OUTLINES (top of the rail) hides the dashed boxes while you look.
     SHOW HIDDEN shows the controls that only appear when you hover (the
     buttons on a thread row, the row under a message), so you can edit
     them and see it; it is for editing only and is not part of the theme.
     Panels (CONFIG, CHARS, MODS...) can be edited with the rail open.
     While a part is chosen, every copy of it on screen stays outlined,
     and each change makes the outlines pulse, so you can see what moved
     even when the change is small. If none is on screen, the rail says
     where to find one (open CONFIG for a panel, a reply with code for a
     code block...). Every verb has a CLEAR, and the part has CLEAR THIS
     PART. UNDO takes back the last change (30 steps).

     EVERYWHERE, under the parts:
       FOUNDATION   four colours (BACKGROUND, TEXT, MAIN, AI) the whole app is
                    worked out from, with a readability check and FIX,
                    and STARTERS: whole looks to begin from (NEON is
                    stock's own colours)
       ALL COLOURS  the fifty individual colours, each following the
                    foundation until you take it over; FOLLOW hands it back
       LOOK         GLOW on/off, CRT scanlines on/off, roundness, font
       LAYOUT       sidebar left or right and its width, how wide bubbles
                    are, which side your messages sit, avatar size; a
                    READING COLUMN (narrow chat, like a book), STYLE
                    (bubbles / all on the left / centred / document: no
                    bubbles at all), the GAP between bubbles, TYPE AT THE
                    TOP, and QUICK HIDES (avatars, reply timers, the row
                    of buttons under a message, the USR// SYS// prefixes,
                    the prompt in the top bar, the sidebar footer, the
                    top bar)
       TYPE         a font on this device by name, with a browser of looks
                    you can see; base text size, caps titles
       WORDS        the little labels the app writes with CSS: USR //,
                    SYS //, the sysadmin@gobbonet prompt; your words, or none
       PAGE         scrollbars (thin / wide / hidden, colour), the colour
                    of selected text, the pointer
       EFFECTS      ready-made effects: brackets, frames, tails, grain,
                    vignette, glass, bloom, motion... Click one and the
                    app wears it while you look: what it touches is
                    outlined and named, it blinks off and on so you can
                    catch it, and the rail says what to look for and what
                    it needs (a reply being written, scrolling, a click).
                    Each has knobs (size, colour, strength, speed...).
                    HOLD: WITHOUT shows the app without it for as long as
                    you hold the button. KEEP puts it in your theme; DONE
                    stops showing it
       SAMPLE CHAT  puts a sample conversation in the sidebar (markdown,
                    code, a table, maths, a thinking fold, tags, a pinned
                    thread, a folder) so there is something to look at
                    before any model is loaded. REMOVE SAMPLE takes it
                    all out again

     When you like it: give it a NAME, your name in BY, and DOWNLOAD. You
     get one .css file that works on its own, with no mod needed: paste it
     into the MODS panel as a stylesheet, or attach it to a post. COPY puts
     the same text on the clipboard. LOAD reads one of these files back in
     so you can keep working on it. The file's size is shown; pictures make
     it bigger, and the MODS panel takes a stylesheet of up to 2 MB. The
     readout warns you past that.
     THEME (top of the rail) switches your whole theme off and on, to
     compare with how the app looked before.

   GOOD TO KNOW
     - Your work is remembered in this browser until you RESET. RESET forgets
       everything, so DOWNLOAD first if you might want it back; LOAD brings a
       downloaded file back in.
     - Made for GobboNet 1.7.9. A theme file carries the stock look it was
       made over, so after a GobboNet update, LOAD it here and DOWNLOAD again.
     - The downloaded file is the theme. The editor is never part of it.
     - Nothing is downloaded: every font is one the device already has
       (GobboNet 1.8.5 bundled copy; the original fetched
       Google Fonts, which broke GobboNet's fully offline promise).
     - After pasting a new version into the MODS panel, give GobboNet a few
       seconds to save it before you reload the page, or the old version can
       come back. The rail's header shows which version is running.
   ============================================================================ */

(function () {
  'use strict';

  /* ---- SETTINGS -------------------------------------------------------- */
  // STARTERS: whole looks to begin from. room / text / you / ai are colours,
  // glow and crt are on/off, radius is in pixels, font is a name from FONTS.
  const STARTERS = [
    ['neon',   { room: '#020205', text: '#e0f8ff', you: '#00f3ff', ai: '#d900ff', glow: true,  crt: true,  radius: 6,  font: 'mono' }],   // stock's four colours
    ['goblin', { room: '#141518', text: '#e9e5da', you: '#8fd63a', ai: '#b367d9', glow: false, crt: false, radius: 8,  font: 'mono' }],
    ['paper',  { room: '#f4efe6', text: '#2b2a26', you: '#1f6f8b', ai: '#9a3b6b', glow: false, crt: false, radius: 8,  font: 'sans' }],
    ['forest', { room: '#101a12', text: '#e6ecd9', you: '#8fd63a', ai: '#d9b35a', glow: false, crt: false, radius: 10, font: 'sans' }],
    ['ember',  { room: '#1a1012', text: '#f1e4d8', you: '#ff7a45', ai: '#ffc857', glow: true,  crt: false, radius: 4,  font: 'mono' }],
    ['slate',  { room: '#1c2026', text: '#dde3ea', you: '#7fb3ff', ai: '#c79bff', glow: false, crt: false, radius: 12, font: 'sans' }],
  ];
  // FONTS: the choices in the FONT box. The first is GobboNet's own. A Google
  // Font typed in TYPE goes in front of the chosen one.
  const FONTS = {
    mono:   "'Atkinson Hyperlegible Mono', 'Cascadia Code', 'Consolas', monospace",
    sans:   "'Atkinson Hyperlegible', 'Segoe UI', system-ui, sans-serif",
    serif:  "Georgia, 'Times New Roman', serif",
    system: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  };
  // PARTS: what you can click. id, the name shown, what on the page it is
  // (a CSS selector), a line about it, and where to find one when none is
  // on screen. Order matters only for the list.
  const PARTS = [
    ['room',     'Background',      'body',                              'the background behind everything', ''],
    ['sidebar',  'Sidebar',         '#sidebar',                          'the column with your threads', 'open the sidebar (the button top left)'],
    ['sidehead', 'Sidebar header',  '.sidebar-header',                   'the logo, HOME, + THREAD, + GROUP and the search', 'open the sidebar'],
    ['thread',   'Thread rows',     '.thread-item',                      'each conversation in the sidebar', 'start a thread with + THREAD'],
    ['sidefoot', 'Sidebar footer',  '.sidebar-footer',                   'the six panel buttons', 'open the sidebar'],
    ['topbar',   'Top bar',         '.chat-header',                      'the model picker and the thread title', ''],
    ['chat',     'Chat area',       '#messages',                         'the space the bubbles sit in', 'open a thread'],
    ['you',      'Your bubbles',    '.message-user',                     'what you said', 'open a thread you have written in'],
    ['ai',       'AI bubbles',      '.message-assistant',                'what the AI said', 'open a thread with a reply in it'],
    ['cot',      'Thinking fold',   '.cot-block',                        'the AI\'s thinking, folded inside its bubble', 'needs a reply from a model with thinking on'],
    ['input',    'Input bar',       '.input-area',                       'where you type, with its buttons', 'open a thread'],
    ['textbox',  'Text box',        '#msg-input',                        'the box you type in', 'open a thread'],
    ['send',     'Send button',     '#send-btn',                         'the filled button', 'open a thread'],
    ['buttons',  'Buttons',         '.btn',                              'every ordinary button in the app', ''],
    ['titles',   'Titles',          '.sidebar-header h1, .landing-title', 'GOBBONET in the sidebar and on the home page', 'open the sidebar, or go HOME'],
    ['home',     'Home page',       '.landing-page',                     'what you see with no thread open', 'press HOME'],
    ['sections', 'Home page cards', '.landing-section',                  'the boxes on the home page', 'press HOME'],
    ['panels',   'Panels',          '.modal',                            'CONFIG, CHARS, MODS and the other pop-up panels', 'open CONFIG, CHARS or any other panel (the rail stays)'],
    ['cards',    'Character cards', '.card-item',                        'in the CHARS panel', 'open the CHARS panel'],
    ['code',     'Code blocks',     'pre',                               'code the AI writes', 'open a thread with code in a reply'],
    ['links',    'Links',           '#messages a',                       'links in messages', 'open a thread with a link in a reply'],
    ['tags',     'Tags',            '.tag-pill',                         'the little labels on threads', 'give a thread a tag (hover it in the sidebar)'],
    ['undo',     'Undo bar',        '#undo-toast',                       'the UNDO bar that shows for ten seconds after a delete', 'delete a message or a thread, then look at the bottom of the screen'],
    ['tour',     'Tour card',       '.tour-card',                        'the card of the first-run tour', 'CONFIG > Basics > Tour > SHOW ME AROUND'],
    // 1.8
    ['groupbar', 'Group bar',       '#group-bar',                        'who is in a group chat, whose turn it is, NEXT and AUTO', 'start a chat with + GROUP (needs a group: CHARS > GROUPS)'],
    ['files',    'Files panel',     '#files-panel',                      'files the AI wrote, open beside the chat', 'open a chat where the AI wrote a file, then the file button in the top bar'],
    ['tools',    'Tool calls',      '.tool-block',                       'the fold that shows the tools a character used', 'needs a reply from a character whose tools are switched on'],
    ['strip',    'Notice strip',    '.cast-mismatch',                    'the one-line notes above the message box ("Replying as...", "This chat used...")', 'open a chat whose model or character is not the one loaded'],
    // 1.8.2
    ['search',   'Web search results', '.search-results-card',           'the card under a message that was looked up online first: results, whole articles, the exact text sent', 'switch the magnifier by the message box on and send a message'],
    ['notstarted', 'Reply not started', '.turn-interrupted',             'the note with REPLY NOW when a reply never began', 'shows only when the page was closed before a reply started'],
    // 1.8.3
    ['recover',  'Recover rows',    '.recover-item',                     'a chat or a daily copy in DATA > RECOVER, with its buttons', 'DATA > RECOVER, once the PC has kept a deleted chat or a daily copy'],
  ];
  // QUICK HIDES (LAYOUT): things people often want gone; key, selector, what it is
  const HIDES = [
    ['avatars', '.msg-avatar', 'the avatars'],
    ['times', '.gen-time', 'the reply timers'],
    ['actions', '.message-actions', 'the row of buttons under a message'],
    ['prefixes', '.message-role::before', 'the USR // and SYS // prefixes'],
    ['prompt', '.chat-header .thread-title::before', 'the sysadmin@gobbonet prompt in the top bar'],
    ['footer', '.sidebar-footer', 'the sidebar footer buttons'],
    ['topbar', '.chat-header', 'the top bar'],
  ];
  // WORDS: the little labels the app writes with CSS; key, selector, name, stock text
  const LABELS = [
    ['you', '.message-user .message-role::before', 'your label', 'USR // '],
    ['ai', '.message-assistant .message-role::before', "the AI's label", 'SYS // '],
    ['prompt', '.chat-header .thread-title::before', 'the prompt in the top bar', 'sysadmin@gobbonet:~# '],
  ];
  // GobboNet 1.8.5 (bundled copy): the font browser in TYPE offers looks made
  // from fonts already on the device (GobboNet mono is the app's own list),
  // so nothing is fetched from the internet. Each look is a list: the first font the device
  // has is used. OLD_GOOGLE maps the Google Fonts the original offered to the
  // nearest look, so themes saved with one still look close and stay offline.
  const OFFLINE_FONTS = [
    ['GobboNet mono',  "'Atkinson Hyperlegible Mono', 'Cascadia Code', Consolas, monospace"],
    ['Clean sans',     "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', 'Helvetica Neue', Arial, sans-serif"],
    ['Friendly sans',  "Verdana, 'Trebuchet MS', 'DejaVu Sans', 'Noto Sans', sans-serif"],
    ['Rounded',        "ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Varela Round', 'Nunito', 'Trebuchet MS', sans-serif"],
    ['Book serif',     "'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', 'URW Palladio L', Georgia, serif"],
    ['Classic serif',  "Georgia, Cambria, 'Times New Roman', 'Liberation Serif', 'DejaVu Serif', serif"],
    ['Fancy serif',    "Didot, 'Bodoni 72', 'Bodoni MT', 'Big Caslon', Georgia, serif"],
    ['Carved caps',    "Trajan, 'Trajan Pro', Optima, Candara, 'Palatino Linotype', serif"],
    ['Code mono',      "ui-monospace, 'SF Mono', Menlo, 'Cascadia Code', Consolas, 'DejaVu Sans Mono', 'Liberation Mono', monospace"],
    ['Typewriter',     "'American Typewriter', 'Courier New', Courier, 'Nimbus Mono L', monospace"],
    ['Narrow bold',    "Impact, Haettenschweiler, 'Arial Narrow', 'Franklin Gothic Medium', 'DejaVu Sans Condensed', sans-serif"],
    ['Handwriting',    "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', 'Chalkboard SE', cursive"],
    ['Comic',          "'Comic Sans MS', 'Chalkboard SE', 'Comic Neue', cursive"],
  ];
  const OLD_GOOGLE = {
    'Inter': 'Clean sans', 'Roboto': 'Clean sans', 'Open Sans': 'Clean sans', 'Lato': 'Clean sans', 'Montserrat': 'Clean sans', 'Poppins': 'Clean sans',
    'Nunito': 'Rounded', 'Quicksand': 'Rounded',
    'Lora': 'Book serif', 'Merriweather': 'Book serif', 'EB Garamond': 'Book serif', 'Playfair Display': 'Fancy serif', 'Cinzel': 'Carved caps',
    'Space Mono': 'Code mono', 'JetBrains Mono': 'Code mono', 'Fira Code': 'Code mono', 'IBM Plex Mono': 'Code mono',
    'VT323': 'Code mono', 'Press Start 2P': 'Code mono', 'Orbitron': 'Narrow bold', 'Bangers': 'Narrow bold',
    'Caveat': 'Handwriting', 'Comic Neue': 'Comic', 'Special Elite': 'Typewriter',
  };
  // the font list for a name: a look from the list above, a Google Font from
  // an older theme (its nearest look), or any other name as a font on this
  // device, with the fallback behind it when the device does not have it
  function localStack(name, fallback) {
    const n = String(name || '').trim().replace(/['"\\;{}<>]/g, '');
    if (!n) return fallback;
    const look = OFFLINE_FONTS.find((f) => f[0].toLowerCase() === n.toLowerCase()) || OFFLINE_FONTS.find((f) => f[0] === OLD_GOOGLE[n]);
    return look ? look[1] + ', ' + fallback : `'${n}', ${fallback}`;
  }
  // Plain names for the pieces the app itself names by class or id. Anything
  // not listed gets its class name with the dashes taken out.
  const NAMES = {
    // 1.8: group chats, the Files panel, tool calls, Auto Reroll, the update check, MCP servers, entry switches
    'group-bar': 'Group bar', 'group-bar-name': 'Group name', 'group-bar-members': 'Group members', 'group-bar-controls': 'NEXT and AUTO', 'group-bar-status': 'Whose turn line',
    'group-chip': 'Member chip', 'group-chip-next': 'Next speaker', 'group-chip-speaking': 'Member replying now', 'group-chip-muted': 'Muted member', 'group-chip-mute': 'Mute button', 'group-chip-user': 'Your place in the order',
    'group-editor': 'Group editor', 'group-member-row': 'Group member row', 'group-member-name': 'Member name', 'group-picker': 'Group picker', 'group-picker-item': 'Group in the picker',
    'group-avatar': 'Group picture', 'group-face': 'Member face', 'landing-group-card': 'Group card', 'landing-group-list': 'Your groups', 'thread-group-badge': 'Group chat mark', 'sidebar-new-row': 'New thread and group buttons',
    'files-panel': 'Files panel', 'files-head': 'Files panel top', 'files-title': 'File name', 'files-row': 'File row', 'files-row-name': 'File name', 'files-row-meta': 'File details',
    'files-view': 'File view', 'files-tabs': 'Preview and code tabs', 'files-tab': 'Preview or code tab', 'files-versions': 'File versions', 'files-actions': 'File buttons', 'files-toggle': 'Files button', 'files-empty': 'No files note', 'file-folded': 'Folded file',
    'tool-block': 'Tool calls', 'tool-summary': 'Tool calls fold', 'tool-content': 'Tool calls opened', 'tool-call': 'Tool call', 'tool-call-name': 'Tool name', 'tool-call-result': 'Tool result', 'tool-call-error': 'Failed tool call',
    'gen-reroll-badge': 'Auto Reroll mark', 'about-update': 'Update check', 'about-update-line': 'Update message', 'model-follow': 'Model switch strip', 'cast-mismatch': 'Notice strip',
    'mcp-server': 'MCP server row', 'mcp-form': 'MCP server form', 'mcp-tools': 'MCP tool list', 'ext-entry-enabled': 'Entry switch', 'ext-entry-enabled-wrap': 'Entry switch',
    // 1.8.3: DATA > RECOVER
    'recover-section': 'Recover section', 'recover-list': 'Recover list', 'recover-item': 'Recover row', 'ri-name': 'Chat name', 'ri-meta': 'What is known about it',
    'ri-buttons': 'Row buttons', 'recover-actions': 'PUT ALL BACK and EMPTY', 'recover-diff': 'Missing chats in a copy', 'recover-status': 'Recover message',
    // 1.8.2: whole-article web search, REPLY NOW, interrupted lore passes, OLDER MODELS, CONFIG's Web Search
    'search-results-summary': 'Search summary line', 'search-entry-note': 'How much of the article', 'search-entry-more': 'Show the whole result', 'search-entry-full': 'Whole result text',
    'search-entry-h': 'Article heading', 'search-raw': 'Exact text sent', 'search-raw-text': 'Exact text sent', 'turn-interrupted': 'Reply not started note', 'turn-reply-now': 'REPLY NOW button', 'turn-dismiss': 'DISMISS button',
    'lore-banner-retry': 'Lore retry note', 'lore-interrupted': 'Interrupted pass', 'catalog-older-note': 'Older models note', 'model-catalog-list-row': 'Current or older list', 'web-search-group': 'Web Search box',
    'set-search-provider': 'Search provider', 'search-wikipedia-row': 'Wikipedia language', 'search-searxng-row': 'SearXNG address', 'search-settings-save': 'SAVE WEB SEARCH', 'search-test-btn': 'TEST button',
    // 1.7.9: settings sections and search, the tour, the undo bar, mod rows, the model catalogue tiers
    'cfg-section': 'Settings section', 'cfg-section-title': 'Settings section title', 'cfg-section-blurb': 'Settings section note', 'cfg-search': 'Settings search box',
    'cfg-search-row': 'Settings search row', 'cfg-h-basics': 'Basics heading', 'cfg-h-chat': 'Characters & Chat heading', 'cfg-h-model': 'Model & Performance heading', 'cfg-h-network': 'Devices & Network heading', 'cfg-h-advanced': 'Advanced heading', 'cfg-advanced': 'Advanced settings fold', 'tour-card': 'Tour card', 'tour-title': 'Tour title', 'tour-text': 'Tour text',
    'tour-actions': 'Tour buttons', 'tour-spot': 'Tour spotlight', 'tour-count': 'Tour step counter', 'undo-toast': 'Undo bar', 'undo-toast-text': 'Undo bar text',
    'undo-toast-btn': 'Undo button', 'undo-toast-bar': 'Undo countdown', 'mod-row': 'Mod row', 'mod-name': 'Mod name', 'mod-meta': 'Mod details', 'mod-switch': 'Mod switch',
    'mod-badge': 'Mod badge', 'mod-tools': 'Mod row buttons', 'mods-body': 'Mods list', 'endorsed-row': 'Endorsed mod row', 'catalog-tier': 'Model tier heading', 'catalog-tier-blurb': 'Model tier note',
    'app': 'The whole app', 'sidebar': 'Sidebar', 'sidebar-header': 'Sidebar header', 'sidebar-header-row': 'Logo row',
    'thread-search-wrap': 'Thread search box', 'thread-search': 'Thread search box', 'thread-list': 'Thread list', 'thread-item': 'Thread row',
    'thread-title': 'Thread title', 'thread-ctrl': 'Thread row buttons', 'thread-ctrl-btn': 'Thread row button', 'thread-tags': 'Thread tags',
    'sidebar-footer': 'Sidebar footer', 'sidebar-footer-btns': 'Panel buttons row', 'chat': 'Main column', 'chat-header': 'Top bar',
    'header-model-wrap': 'Model picker', 'model-select': 'Model dropdown', 'messages': 'Chat area', 'message': 'Message bubble',
    'message-user': 'Your bubble', 'message-assistant': 'AI bubble', 'message-system-inject': 'System note bubble', 'msg-avatar': 'Avatar',
    'message-role': 'Name on a message', 'message-header': 'Message header row', 'message-content': 'Message text', 'message-actions': 'Message buttons row',
    'msg-action-btn': 'Message button', 'cot-block': 'Thinking fold', 'cot-summary': 'Thinking fold header', 'cot-content': 'Thinking text',
    'input-area': 'Input bar', 'msg-input': 'Text box', 'send-btn': 'Send button', 'attach-btn': 'Attach button', 'search-toggle': 'Web search button',
    'context-info': 'Token counter', 'welcome': 'Welcome text', 'landing-page': 'Home page', 'landing-title': 'Home page title',
    'landing-section': 'Home page card', 'landing-section-header': 'Card header', 'landing-card': 'Card row', 'landing-char-card': 'Character row',
    'landing-char-name': 'Character name', 'landing-char-desc': 'Character description', 'landing-preset-card': 'Default character row',
    'landing-char-info': 'Character text', 'landing-char-list': 'Character list', 'landing-char-avatar': 'Character avatar', 'landing-sched-list': 'Scheduled task list',
    'landing-sched-item': 'Scheduled task row', 'landing-status': 'Status line', 'card-item': 'Character card', 'card-grid': 'Character grid',
    'card-name': 'Card name', 'card-desc': 'Card description', 'modal-backdrop': 'Dim layer behind a panel', 'modal': 'Panel', 'modal-actions': 'Panel button row',
    'form-group': 'Form field', 'form-hint': 'Help text', 'form-row': 'Form row', 'btn': 'Button', 'btn-fill': 'Filled button', 'btn-block': 'Wide button',
    'btn-sm': 'Small button', 'btn-danger': 'Danger button', 'md-table': 'Table', 'md-code-block': 'Code block', 'math-block': 'Maths block',
    'gen-time': 'Reply time badge', 'variant-nav': 'Version arrows', 'branch-origin-bar': 'Branch banner', 'privacy-badge': 'Privacy badge',
    'ext-section': 'Mods section', 'ext-entry': 'Mod entry', 'tag-pill': 'Tag', 'badge': 'Badge', 'status-light': 'Status light', 'dialog-text': 'Dialogue',
    'data-section': 'Data section', 'data-section-header': 'Data section header', 'cast-section-header': 'Cast header', 'search-results-card': 'Search result',
  };
  const TAG_NAMES = { pre: 'Code block', code: 'Code', table: 'Table', blockquote: 'Quote', textarea: 'Text box', input: 'Input box', select: 'Dropdown',
    button: 'Button', h1: 'Heading', h2: 'Heading', h3: 'Heading', h4: 'Heading', a: 'Link', ul: 'List', ol: 'Numbered list', li: 'List item', p: 'Paragraph',
    img: 'Picture', label: 'Label', details: 'Fold', summary: 'Fold header', span: 'Text', div: 'Box', strong: 'Bold text', em: 'Italic text' };
  const READABLE = 4.5;       // the contrast a colour needs against its background to count as readable
  const MAX_PICTURE = 1600;   // pictures are shrunk to this many pixels on their long side before they go in the file
  const UNDO_STEPS = 30;
  /* ---------------------------------------------------------------------- */

  const VERSION = '1.2.2';
  const KEY = 'themeEditor';
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);

  if (window.themeEditor && window.themeEditor.uninstall) { try { window.themeEditor.uninstall(); } catch (e) {} }

  const BASELINE = `
/* baseline: generated overrides only, stock token values */
/* GENERATED by ui/tools/tokenize_css.py -- do not edit; re-run instead.
   Base colours the stock stylesheets use as literals but never named.
   Each is set to its original value, so nothing changes until a theme
   redefines it. Rename one in CURATED_NAMES inside tokenize_css.py. */

:root {
  /* 9 uses: 13-components.css. stock references var(--amber, #ffaa00) but never defines it */
  --amber: #ffaa00;
  /* 8 uses: 11-panels.css, 13-components.css, 15-lore-view.css, chat.html. stock references var(--orange, #ff9500) but never defines it */
  --orange: #ff9500;
  /* 23 uses: 02-layout.css, 04-chat.css, 05-modals.css, 06-cards.css, 07-message-extras.css, 09-dashboard.css, 11-panels.css, 12-organisation.css, 13-components.css, 19-tour.css, chat.html */
  --black-pure: #000000;
  /* 32 uses: 01-tokens.css, 02-layout.css, 04-chat.css, 05-modals.css, 06-cards.css, 07-message-extras.css, 08-pickers.css, 09-dashboard.css, 13-components.css, 15-lore-view.css, 20-files-panel.css, 21-groups.css. role split of --black-pure (fill uses); defaults to it */
  --recess: var(--black-pure);
  /* 69 uses: 03-threads.css, 04-chat.css, 06-cards.css, 07-message-extras.css, 09-dashboard.css, 10-responsive.css, 11-panels.css, 13-components.css, 15-lore-view.css, 17-markdown.css, 18-config-sections.css, 19-tour.css, 20-files-panel.css, 21-groups.css, chat.html */
  --white-pure: #ffffff;
  /* 4 uses: 03-threads.css, 04-chat.css. role split of --white-pure (shadow uses); defaults to it */
  --glint: var(--white-pure);
  /* 20 uses: 03-threads.css, 06-cards.css, 13-components.css, chat.html */
  --green-alt: #00ff41;
  /* 74 uses: 03-threads.css, 04-chat.css, 07-message-extras.css, 11-panels.css, 12-organisation.css, 13-components.css, 15-lore-view.css, 17-markdown.css, 18-config-sections.css, 19-tour.css, 20-files-panel.css, chat.html. the least opacity any translucent text colour gets; 0% = as stock */
  --text-alpha-floor: 0%;
  /* 2 uses: 03-threads.css */
  --red-soft: #ff6b6b;
  /* 5 uses: 04-chat.css */
  --cyan-alt: #00f0ff;
  /* 1 uses: 06-cards.css */
  --lit-0a0a0e: #0a0a0e;
  /* 3 uses: 11-panels.css, chat.html */
  --lit-ffa500: #ffa500;
  /* 1 uses: 11-panels.css */
  --lit-ffc864: #ffc864;
  /* 1 uses: 11-panels.css */
  --lit-ffb347: #ffb347;
  /* 4 uses: 11-panels.css, 13-components.css */
  --lit-0a0a0f: #0a0a0f;
  /* 1 uses: 13-components.css */
  --lit-ff5050: #ff5050;
  /* 1 uses: 13-components.css */
  --lit-ff7878: #ff7878;
  /* 1 uses: 15-lore-view.css */
  --lit-e8b34a: #e8b34a;
  /* 1 uses: 16-math.css */
  --lit-ffb000: #ffb000;
  /* 1 uses: 17-markdown.css */
  --lit-6b7f8a: #6b7f8a;
  /* 1 uses: 17-markdown.css */
  --lit-7ee787: #7ee787;
  /* 1 uses: 17-markdown.css */
  --lit-ffb86c: #ffb86c;
  /* 1 uses: 17-markdown.css */
  --lit-79c0ff: #79c0ff;
  /* 1 uses: 17-markdown.css */
  --lit-ffd866: #ffd866;
}
/* GENERATED by ui/tools/tokenize_css.py -- do not edit; re-run instead.
   Every stock rule that carried a literal colour, re-declared with the
   literal expressed as a token. Loaded after stock CSS, so it wins ties.
   Under stock token values this file changes nothing visible. */

/* ===== 01-tokens.css ===== */
/* 01-tokens.css:38 */
:root {
  --user-bg: color-mix(in srgb, var(--cyan-dim) 15%, transparent);
  --ai-bg: color-mix(in srgb, var(--magenta-dim) 15%, transparent);
  --glow-cyan: 0 0 10px color-mix(in srgb, var(--cyan-bright) 40%, transparent), 0 0 20px color-mix(in srgb, var(--cyan-bright) 20%, transparent);
  --glow-magenta: 0 0 10px color-mix(in srgb, var(--magenta) 40%, transparent), 0 0 20px color-mix(in srgb, var(--magenta) 20%, transparent);
  --glow-red: 0 0 10px color-mix(in srgb, var(--red-neon) 50%, transparent);
  --glow-text-c: 0 0 8px color-mix(in srgb, var(--cyan-bright) 60%, transparent);
  --glow-text-m: 0 0 8px color-mix(in srgb, var(--magenta) 60%, transparent);
}
@keyframes pulse-glow {
  /* 01-tokens.css:99 */
  0%, 100% {
    box-shadow: 0 0 8px color-mix(in srgb, var(--cyan-bright) 30%, transparent);
  }
  /* 01-tokens.css:100 */
  50% {
    box-shadow: var(--glow-cyan);
  }
}
/* 01-tokens.css:115 */
body::after {
  background: repeating-linear-gradient(0deg in srgb,
    color-mix(in srgb, var(--recess) 15%, transparent),
    color-mix(in srgb, var(--recess) 15%, transparent) 1px,
    transparent 1px,
    transparent 2px
  );
}

/* ===== 02-layout.css ===== */
/* 02-layout.css:11 */
#sidebar {
  box-shadow: 5px 0 15px color-mix(in srgb, var(--black-pure) 50%, transparent);
}
/* 02-layout.css:37 */
.sidebar-close-btn {
  background: color-mix(in srgb, var(--red-neon) 8%, transparent);
}
/* 02-layout.css:61 */
#sidebar-overlay {
  background: color-mix(in srgb, var(--recess) 60%, transparent);
}
/* 02-layout.css:74 */
.sidebar-header {
  background: color-mix(in srgb, var(--cyan-bright) 2%, transparent);
}
/* 02-layout.css:93 */
.btn {
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
  text-shadow: 0 0 3px color-mix(in srgb, var(--cyan-bright) 30%, transparent);
}
/* 02-layout.css:113 */
.btn:hover, .btn:focus-visible {
  background: color-mix(in srgb, var(--cyan-bright) 15%, transparent);
}
/* 02-layout.css:120 */
.btn-fill {
  background: var(--cyan-dim);
}
/* 02-layout.css:125 */
.btn-fill:hover, .btn-fill:focus-visible {
  background: var(--cyan-bright);
}
/* 02-layout.css:130 */
.btn-danger {
  text-shadow: 0 0 4px color-mix(in srgb, var(--red-neon) 50%, transparent);
}
/* 02-layout.css:131 */
.btn-danger:hover {
  background: var(--red-neon);
}
/* 02-layout.css:134 */
.btn-amber {
  text-shadow: var(--glow-text-m);
}
/* 02-layout.css:135 */
.btn-amber:hover {
  background: color-mix(in srgb, var(--magenta) 15%, transparent);
}

/* ===== 03-threads.css ===== */
/* 03-threads.css:12 */
.thread-item {
  background: color-mix(in srgb, var(--white-pure) 1%, transparent);
}
/* 03-threads.css:27 */
.thread-item:hover {
  border-color: color-mix(in srgb, var(--cyan-bright) 20%, transparent);
  border-left-color: var(--cyan-dim);
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
}
/* 03-threads.css:28 */
.thread-item.active {
  border-color: color-mix(in srgb, var(--cyan-bright) 30%, transparent);
  border-left-color: var(--cyan-bright);
  background: color-mix(in srgb, var(--cyan-bright) 10%, transparent);
  box-shadow: inset 0 0 10px color-mix(in srgb, var(--cyan-bright) 5%, transparent);
}
/* 03-threads.css:29 */
.thread-item.thread-pinned {
  border-left-color: var(--magenta);
}
/* 03-threads.css:47 */
.thread-item.active .thread-name {
  text-shadow: 0 0 5px color-mix(in srgb, var(--glint) 30%, transparent);
}
/* 03-threads.css:51 */
.tag-pill {
  background: color-mix(in srgb, var(--tc, var(--cyan-dim)) 12%, transparent);
}
/* 03-threads.css:96 */
.thread-ctrl-btn {
  background: none;
}
/* 03-threads.css:110 */
.thread-ctrl-btn:hover {
  background: color-mix(in srgb, var(--cyan-bright) 10%, transparent);
}
/* 03-threads.css:111 */
.thread-del-btn:hover {
  background: color-mix(in srgb, var(--red-neon) 10%, transparent) !important;
}
/* 03-threads.css:116 */
.thread-export-btn:hover {
  background: color-mix(in srgb, var(--green-alt) 10%, transparent);
}
/* 03-threads.css:127 */
.thread-item.drag-over-before {
  border-top: 2px solid var(--cyan-bright) !important;
}
/* 03-threads.css:131 */
.thread-item.drag-over-after {
  border-bottom: 2px solid var(--cyan-bright) !important;
}
/* 03-threads.css:135 */
.folder-hdr.drag-folder-over {
  background: color-mix(in srgb, var(--cyan-bright) 8%, transparent) !important;
  border: 1px dashed var(--cyan-dim) !important;
}
/* 03-threads.css:140 */
.unfiled-label.drag-folder-over {
  background: color-mix(in srgb, var(--cyan-bright) 6%, transparent);
}
/* 03-threads.css:146 */
.sidebar-footer {
  background: var(--black);
}
/* 03-threads.css:166 */
.sync-indicator:hover {
  border-color: var(--border);
}
/* 03-threads.css:169 */
.sync-indicator[data-status="idle"] {
  color: color-mix(in srgb, var(--white-pure) max(40%, var(--text-alpha-floor)), transparent);
}
/* 03-threads.css:170 */
.sync-indicator[data-status="error"] {
  color: var(--red-soft);
  border-color: color-mix(in srgb, var(--red-soft) 30%, transparent);
}
/* 03-threads.css:173 */
.rename-input {
  background: var(--black);
}

/* ===== 04-chat.css ===== */
/* 04-chat.css:9 */
#chat {
  background: radial-gradient(circle at center, var(--surface) 0%, var(--black) 100%);
}
/* 04-chat.css:17 */
.chat-header {
  background: color-mix(in srgb, var(--recess) 40%, transparent);
}
/* 04-chat.css:28 */
.toggle-sidebar {
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
}
/* 04-chat.css:39 */
.toggle-sidebar:hover {
  background: var(--cyan-bright);
  color: var(--black);
  box-shadow: var(--glow-cyan);
}
/* 04-chat.css:41 */
.home-btn {
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
}
/* 04-chat.css:53 */
.home-btn:hover {
  background: var(--cyan-bright);
  color: var(--black);
  box-shadow: var(--glow-cyan);
}
/* 04-chat.css:57 */
.chat-header .thread-title {
  color: var(--white);
  text-shadow: 0 0 5px color-mix(in srgb, var(--glint) 40%, transparent);
}
/* 04-chat.css:74 */
.status-dot {
  background: var(--red-neon);
}
/* 04-chat.css:82 */
.status-dot.connected {
  background: var(--green-neon);
  box-shadow: 0 0 10px color-mix(in srgb, var(--green-neon) 60%, transparent);
}
/* 04-chat.css:85 */
.status-label {
  text-shadow: var(--glow-text-m);
}
/* 04-chat.css:94 */
.privacy-badge {
  filter: drop-shadow(0 0 4px color-mix(in srgb, var(--green-neon) 60%, transparent));
}
/* 04-chat.css:126 */
.message {
  box-shadow: 0 4px 15px color-mix(in srgb, var(--black-pure) 20%, transparent);
}
/* 04-chat.css:139 */
.message-user {
  background: var(--user-bg);
  border-color: color-mix(in srgb, var(--cyan-bright) 10%, transparent);
  border-left-color: var(--user-border);
}
/* 04-chat.css:145 */
.message-assistant {
  background: var(--ai-bg);
  border-color: color-mix(in srgb, var(--magenta) 10%, transparent);
  border-left-color: var(--ai-border);
}
/* 04-chat.css:154 */
.message-system-inject {
  background: color-mix(in srgb, var(--magenta) 10%, transparent);
  border: 1px solid var(--magenta-dim);
  border-left-color: var(--magenta);
  text-shadow: 0 0 5px color-mix(in srgb, var(--magenta) 30%, transparent);
}
/* 04-chat.css:170 */
.msg-header {
  border-bottom: 1px solid color-mix(in srgb, var(--white-pure) 5%, transparent);
}
/* 04-chat.css:175 */
.gen-time {
  color: color-mix(in srgb, var(--white) max(35%, var(--text-alpha-floor)), transparent);
}
/* 04-chat.css:186 */
.gen-time-live {
  color: var(--green-neon);
  text-shadow: 0 0 6px color-mix(in srgb, var(--green-neon) 35%, transparent);
}
/* 04-chat.css:192 */
.gen-cap-badge {
  color: var(--magenta);
}
/* 04-chat.css:205 */
.gen-reroll-badge {
  color: var(--cyan-mid);
}
/* 04-chat.css:215 */
.gen-reroll-badge.gen-reroll-kept {
  color: var(--magenta);
}
/* 04-chat.css:216 */
.msg-avatar {
  border: 2px solid var(--border);
  background: var(--black);
  color: var(--cyan-mid);
  box-shadow: inset 0 0 10px color-mix(in srgb, var(--black-pure) 80%, transparent);
}
/* 04-chat.css:233 */
.message-user .msg-avatar {
  border-color: var(--cyan-dim);
  color: var(--cyan-bright);
  box-shadow: inset 0 0 12px color-mix(in srgb, var(--black-pure) 85%, transparent), 0 0 9px color-mix(in srgb, var(--cyan-bright) 22%, transparent);
}
/* 04-chat.css:234 */
.message-assistant .msg-avatar {
  border-color: var(--magenta-dim);
  color: var(--magenta);
  box-shadow: inset 0 0 12px color-mix(in srgb, var(--black-pure) 85%, transparent), 0 0 9px color-mix(in srgb, var(--magenta) 22%, transparent);
}
/* 04-chat.css:244 */
.message-user .message-role {
  color: var(--cyan-bright);
  text-shadow: var(--glow-text-c);
}
/* 04-chat.css:246 */
.message-assistant .message-role {
  color: var(--magenta);
  text-shadow: var(--glow-text-m);
}
/* 04-chat.css:253 */
.message-content strong {
  text-shadow: 0 0 2px color-mix(in srgb, var(--cyan-bright) 30%, transparent);
}
/* 04-chat.css:254 */
.message-assistant .message-content strong {
  text-shadow: 0 0 2px color-mix(in srgb, var(--glint) 30%, transparent);
}
/* 04-chat.css:255 */
.message-content em {
  color: color-mix(in srgb, var(--white-pure) max(70%, var(--text-alpha-floor)), transparent);
}
/* 04-chat.css:257 */
.message-content a {
  color: var(--magenta);
}
/* 04-chat.css:258 */
.message-content a:hover {
  text-shadow: var(--glow-text-m);
}
/* 04-chat.css:260 */
.message-content code {
  background: color-mix(in srgb, var(--recess) 50%, transparent);
  color: var(--cyan-bright);
  border: 1px solid color-mix(in srgb, var(--cyan-bright) 20%, transparent);
}
/* 04-chat.css:269 */
.message-content pre {
  background: var(--black);
  border: 1px solid var(--border);
  border-left: 2px solid var(--magenta);
  box-shadow: inset 0 0 15px color-mix(in srgb, var(--black-pure) 80%, transparent);
}
/* 04-chat.css:292 */
.msg-action-btn {
  background: color-mix(in srgb, var(--recess) 60%, transparent);
  border: 1px solid var(--cyan-dim);
  color: var(--cyan-mid);
}
/* 04-chat.css:306 */
.msg-action-btn:hover {
  background: var(--cyan-bright);
  color: var(--black);
  box-shadow: var(--glow-cyan);
}
/* 04-chat.css:307 */
.msg-action-btn.btn-reroll {
  border-color: var(--magenta);
  color: var(--magenta);
}
/* 04-chat.css:309 */
.msg-action-btn.btn-delete {
  border-color: var(--red-neon);
  color: var(--red-neon);
}
/* 04-chat.css:327 */
.variant-nav {
  border: 1px solid var(--cyan-dim, color-mix(in srgb, var(--cyan-alt) 40%, transparent));
  background: color-mix(in srgb, var(--cyan-alt) 5%, transparent);
}
/* 04-chat.css:338 */
.variant-nav-btn {
  background: transparent;
  border: none;
  color: var(--cyan-bright);
}
/* 04-chat.css:354 */
.variant-nav-btn:hover:not(:disabled) {
  background: var(--cyan-bright);
  color: var(--black);
  box-shadow: var(--glow-cyan);
}
/* 04-chat.css:363 */
.variant-nav-label {
  color: var(--cyan-bright);
  text-shadow: 0 0 4px color-mix(in srgb, var(--cyan-alt) 35%, transparent);
  border-left: 1px solid var(--cyan-dim, color-mix(in srgb, var(--cyan-alt) 30%, transparent));
  border-right: 1px solid var(--cyan-dim, color-mix(in srgb, var(--cyan-alt) 30%, transparent));
}
/* 04-chat.css:381 */
.msg-action-btn.btn-edit {
  border-color: var(--white);
  color: var(--white);
}
/* 04-chat.css:382 */
.msg-action-btn.btn-edit:hover {
  box-shadow: 0 0 10px color-mix(in srgb, var(--glint) 50%, transparent);
}
/* 04-chat.css:385 */
.edit-textarea {
  background: var(--black);
  border: 1px solid var(--magenta);
  color: var(--cyan-bright);
  box-shadow: inset 0 0 10px color-mix(in srgb, var(--magenta) 10%, transparent);
}
/* 04-chat.css:399 */
.edit-textarea:focus {
  border-color: var(--cyan-bright);
  box-shadow: var(--glow-cyan);
}
/* 04-chat.css:403 */
.search-toggle {
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
  border: 1px solid var(--border);
  color: var(--cyan-dim);
}
/* 04-chat.css:415 */
.search-toggle:hover {
  border-color: var(--cyan-bright);
  color: var(--cyan-bright);
  box-shadow: var(--glow-cyan);
}
/* 04-chat.css:416 */
.search-toggle.active {
  border-color: var(--cyan-bright);
  color: var(--black);
  background: var(--cyan-bright);
  box-shadow: var(--glow-cyan);
}
/* 04-chat.css:419 */
.typing-indicator {
  background: color-mix(in srgb, var(--recess) 30%, transparent);
}
/* 04-chat.css:420 */
.typing-indicator span {
  background: var(--magenta);
  box-shadow: var(--glow-magenta);
}
/* 04-chat.css:445 */
.welcome h2 {
  color: var(--white);
  text-shadow: var(--glow-text-c);
}
/* 04-chat.css:455 */
.welcome p {
  color: var(--cyan-mid);
  background: color-mix(in srgb, var(--recess) 40%, transparent);
  border: 1px dashed var(--border);
}
/* 04-chat.css:460 */
.input-area {
  border-top: 1px solid var(--border);
  background: color-mix(in srgb, var(--recess) 60%, transparent);
}
/* 04-chat.css:472 */
#msg-input {
  background: var(--black);
  box-shadow: inset 0 0 10px color-mix(in srgb, var(--black-pure) 80%, transparent);
}
/* 04-chat.css:488 */
#msg-input:focus {
  box-shadow: var(--glow-cyan), inset 0 0 10px color-mix(in srgb, var(--cyan-bright) 10%, transparent);
}
/* 04-chat.css:489 */
#msg-input::placeholder {
  color: color-mix(in srgb, var(--cyan-bright) max(30%, var(--text-alpha-floor)), transparent);
}
/* 04-chat.css:493 */
#stop-btn:hover {
  box-shadow: var(--glow-red);
}
/* 04-chat.css:495 */
.context-info {
  color: var(--cyan-dim);
  background: var(--black);
  border-top: 1px solid var(--border);
}
/* 04-chat.css:520 */
.cast-mismatch {
  color: var(--cyan-bright);
  background: linear-gradient(90deg in srgb, color-mix(in srgb, var(--cyan-bright) 10%, transparent), color-mix(in srgb, var(--cyan-bright) 3%, transparent));
  border-top: 1px solid var(--cyan-dim, color-mix(in srgb, var(--cyan-bright) 40%, transparent));
  border-bottom: 1px solid color-mix(in srgb, var(--cyan-bright) 15%, transparent);
}
/* 04-chat.css:533 */
.cast-mismatch-dot {
  background: var(--cyan-bright);
  box-shadow: 0 0 8px color-mix(in srgb, var(--cyan-bright) 90%, transparent);
}
/* 04-chat.css:542 */
.cast-mismatch-text strong {
  color: var(--white);
}
/* 04-chat.css:543 */
.cast-mismatch-btn {
  color: var(--cyan-bright);
  background: transparent;
  border: 1px solid var(--cyan-dim, color-mix(in srgb, var(--cyan-bright) 40%, transparent));
}
/* 04-chat.css:556 */
.cast-mismatch-btn:hover {
  background: var(--cyan-bright);
  color: var(--black);
  box-shadow: 0 0 10px color-mix(in srgb, var(--cyan-bright) 50%, transparent);
}
/* 04-chat.css:568 */
.auto-continue-bar {
  color: var(--magenta);
  background: linear-gradient(90deg in srgb, color-mix(in srgb, var(--magenta) 10%, transparent), color-mix(in srgb, var(--magenta) 4%, transparent));
  border-top: 1px solid var(--magenta-dim, color-mix(in srgb, var(--magenta) 40%, transparent));
  border-bottom: 1px solid color-mix(in srgb, var(--magenta) 15%, transparent);
  text-shadow: 0 0 4px color-mix(in srgb, var(--magenta) 45%, transparent);
}
/* 04-chat.css:583 */
.auto-continue-pulse {
  background: var(--magenta);
  box-shadow: 0 0 8px color-mix(in srgb, var(--magenta) 90%, transparent), 0 0 14px color-mix(in srgb, var(--magenta) 50%, transparent);
}
/* 04-chat.css:603 */
.auto-continue-cancel {
  background: transparent;
  border: 1px solid var(--magenta);
  color: var(--magenta);
}
/* 04-chat.css:617 */
.auto-continue-cancel:hover {
  background: var(--magenta);
  color: var(--white);
  box-shadow: var(--glow-magenta);
}

/* ===== 05-modals.css ===== */
/* 05-modals.css:9 */
.modal-backdrop {
  background: color-mix(in srgb, var(--recess) 85%, transparent);
}
/* 05-modals.css:23 */
.modal {
  background: var(--surface);
  border: 1px solid var(--cyan-dim);
  box-shadow: 0 0 30px color-mix(in srgb, var(--black-pure) 80%, transparent), 0 0 0 1px color-mix(in srgb, var(--cyan-bright) 10%, transparent);
}
/* 05-modals.css:35 */
.modal::before {
  background: linear-gradient(90deg, transparent, var(--cyan-bright), transparent);
}
/* 05-modals.css:39 */
.modal h2 {
  color: var(--white);
  text-shadow: var(--glow-text-c);
}
/* 05-modals.css:50 */
.form-group label {
  color: var(--magenta);
  text-shadow: 0 0 2px color-mix(in srgb, var(--magenta) 30%, transparent);
}
/* 05-modals.css:61 */
.form-group textarea,
.form-group input[type="text"],
.form-group input[type="password"],
.form-group input[type="number"],
.form-group input[type="time"],
.form-group select {
  background: var(--black);
  border: 1px solid var(--border);
  color: var(--cyan-bright);
}
/* 05-modals.css:77 */
.form-group textarea:focus,
.form-group input:focus,
.form-group select:focus {
  border-color: var(--cyan-bright);
}
/* 05-modals.css:88 */
.form-hint {
  color: var(--cyan-dim);
}
/* 05-modals.css:91 */
.modal-actions {
  border-top: 1px solid var(--border);
}
/* 05-modals.css:102 */
.avatar-preview {
  border: 1px solid var(--cyan-dim);
  background: var(--black);
  color: var(--cyan-dim);
  box-shadow: inset 0 0 10px color-mix(in srgb, var(--black-pure) 80%, transparent);
}
/* 05-modals.css:124 */
.avatar-file-btn {
  border: 1px dashed var(--magenta-dim);
  background: color-mix(in srgb, var(--magenta) 5%, transparent);
  color: var(--magenta);
}
/* 05-modals.css:141 */
.avatar-file-btn:hover {
  border-color: var(--magenta);
  border-style: solid;
  color: var(--white);
  box-shadow: var(--glow-magenta);
  background: color-mix(in srgb, var(--magenta) 20%, transparent);
}

/* ===== 06-cards.css ===== */
/* 06-cards.css:18 */
.card-item {
  border: 1px solid var(--border);
  background: color-mix(in srgb, var(--recess) 30%, transparent);
}
/* 06-cards.css:30 */
.card-item:hover {
  border-color: var(--cyan-dim);
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
}
/* 06-cards.css:31 */
.card-item.active {
  border-color: var(--magenta);
  background: color-mix(in srgb, var(--magenta) 8%, transparent);
  box-shadow: 0 0 15px color-mix(in srgb, var(--magenta) 10%, transparent);
}
/* 06-cards.css:32 */
.card-item .card-avatar {
  background: var(--black);
  border: 2px solid var(--cyan-dim);
  color: var(--cyan-bright);
  box-shadow: inset 0 0 8px color-mix(in srgb, var(--black-pure) 80%, transparent);
}
/* 06-cards.css:49 */
.card-item.active .card-avatar {
  box-shadow: var(--glow-magenta);
}
/* 06-cards.css:52 */
.card-item .card-name {
  color: var(--white);
}
/* 06-cards.css:61 */
.card-item .card-desc {
  color: var(--cyan-dim);
}
/* 06-cards.css:103 */
.card-move-btn {
  background: color-mix(in srgb, var(--recess) 60%, transparent);
  border: 1px solid var(--cyan-dim);
  color: var(--cyan-mid);
}
/* 06-cards.css:116 */
.card-move-btn:hover:not(:disabled) {
  background: var(--cyan-bright);
  color: var(--black);
  box-shadow: var(--glow-cyan);
}
/* 06-cards.css:123 */
.card-move-btn:disabled {
  border-color: var(--border);
}
/* 06-cards.css:128 */
.card-grid-persona .card-move-btn:hover:not(:disabled) {
  box-shadow: 0 0 8px color-mix(in srgb, var(--green-alt) 40%, transparent);
}
/* 06-cards.css:140 */
.cast-section-header {
  border-bottom: 1px solid var(--border);
}
/* 06-cards.css:148 */
.cast-section-header-persona {
  border-bottom-color: var(--green-dim);
}
/* 06-cards.css:151 */
.cast-section-title {
  color: var(--magenta);
  text-shadow: 0 0 2px color-mix(in srgb, var(--magenta) 30%, transparent);
}
/* 06-cards.css:159 */
.cast-section-header-persona .cast-section-title {
  color: var(--green-neon);
  text-shadow: 0 0 4px color-mix(in srgb, var(--green-alt) 30%, transparent);
}
/* 06-cards.css:163 */
.cast-section-sub {
  color: var(--cyan-dim);
}
/* 06-cards.css:171 */
.cast-divider {
  border-top: 1px dashed color-mix(in srgb, var(--white-pure) 6%, transparent);
}
/* 06-cards.css:180 */
.card-grid-persona .card-item.active {
  background: color-mix(in srgb, var(--green-alt) 6%, transparent);
  box-shadow: 0 0 15px color-mix(in srgb, var(--green-alt) 10%, transparent);
}
/* 06-cards.css:185 */
.card-grid-persona .card-item.active .card-avatar {
  box-shadow: 0 0 8px color-mix(in srgb, var(--green-alt) 40%, transparent);
}
/* 06-cards.css:198 */
.btn.btn-persona {
  background: color-mix(in srgb, var(--green-alt) 6%, transparent);
  border-color: var(--green-dim);
  color: var(--green-neon);
}
/* 06-cards.css:203 */
.btn.btn-persona:hover {
  background: color-mix(in srgb, var(--green-alt) 12%, transparent);
  text-shadow: 0 0 6px color-mix(in srgb, var(--green-alt) 50%, transparent);
}
/* 06-cards.css:212 */
.persona-editor-header {
  border: 1px solid var(--green-dim);
  background: color-mix(in srgb, var(--green-alt) 4%, transparent);
}
/* 06-cards.css:222 */
.persona-editor-tag {
  color: var(--green-neon);
  text-shadow: 0 0 4px color-mix(in srgb, var(--green-alt) 30%, transparent);
}
/* 06-cards.css:230 */
.persona-editor-tag-sub {
  color: var(--cyan-dim);
}
/* 06-cards.css:239 */
.bg-preset {
  border: 2px solid var(--border);
}
/* 06-cards.css:247 */
.bg-preset:hover {
  border-color: var(--cyan-bright);
}
/* 06-cards.css:248 */
.bg-preset.selected {
  border-color: var(--magenta);
  box-shadow: var(--glow-magenta);
}
/* 06-cards.css:263 */
.char-dismiss-notice {
  border: 1px solid var(--magenta);
  background: color-mix(in srgb, var(--lit-0a0a0e) 96%, transparent);
  box-shadow: 0 0 18px color-mix(in srgb, var(--black-pure) 70%, transparent), 0 0 0 1px color-mix(in srgb, var(--magenta) 15%, transparent);
  color: var(--white);
}
/* 06-cards.css:297 */
.card-memory-row {
  border: 1px solid var(--border);
}
/* 06-cards.css:301 */
.card-memory-name {
  color: var(--cyan-bright);
}

/* ===== 07-message-extras.css ===== */
/* 07-message-extras.css:16 */
.search-results-card {
  border: 1px solid var(--cyan-dim);
  background: color-mix(in srgb, var(--cyan-bright) 3%, transparent);
}
/* 07-message-extras.css:23 */
.search-results-header {
  color: var(--cyan-bright);
  background: color-mix(in srgb, var(--cyan-bright) 8%, transparent);
  border-bottom: 1px solid var(--cyan-dim);
  text-shadow: var(--glow-text-c);
}
/* 07-message-extras.css:39 */
.search-entry {
  border-bottom: 1px solid color-mix(in srgb, var(--white-pure) 4%, transparent);
}
/* 07-message-extras.css:43 */
.search-entry:last-child {
  border-bottom: none;
}
/* 07-message-extras.css:44 */
.search-entry-title {
  color: var(--magenta);
}
/* 07-message-extras.css:53 */
a.search-entry-title:hover {
  color: var(--white);
  text-shadow: var(--glow-text-m);
}
/* 07-message-extras.css:57 */
.search-entry-content {
  color: var(--cyan-mid);
}
/* 07-message-extras.css:63 */
.search-entry-url {
  color: var(--cyan-dim);
}
/* 07-message-extras.css:75 */
.search-results-summary {
  color: var(--cyan-mid);
  border-bottom: 1px solid color-mix(in srgb, var(--cyan-bright) 8%, transparent);
}
/* 07-message-extras.css:81 */
.search-entry-note {
  color: var(--cyan-dim);
}
/* 07-message-extras.css:86 */
.search-entry-more > summary,
.search-raw > summary {
  color: var(--magenta);
}
/* 07-message-extras.css:94 */
.search-entry-more > summary:hover,
.search-raw > summary:hover {
  color: var(--white);
}
/* 07-message-extras.css:96 */
.search-entry-full,
.search-raw-text {
  border-left: 2px solid var(--cyan-dim);
  color: var(--cyan-mid);
}
/* 07-message-extras.css:109 */
.search-raw-text {
  background: color-mix(in srgb, var(--recess) 25%, transparent);
}
/* 07-message-extras.css:115 */
.search-entry-h {
  color: var(--white);
}
/* 07-message-extras.css:120 */
.search-entry-h3, .search-entry-h4, .search-entry-h5, .search-entry-h6 {
  color: var(--cyan-bright);
}
/* 07-message-extras.css:121 */
.search-raw {
  border-top: 1px solid color-mix(in srgb, var(--cyan-bright) 8%, transparent);
}
/* 07-message-extras.css:127 */
.file-block {
  border: 1px solid var(--magenta-dim);
}
/* 07-message-extras.css:133 */
.file-header {
  background: color-mix(in srgb, var(--magenta) 8%, transparent);
  border-bottom: 1px solid var(--magenta-dim);
}
/* 07-message-extras.css:141 */
.file-name {
  color: var(--magenta);
}
/* 07-message-extras.css:147 */
.file-block pre {
  border: none;
}
/* 07-message-extras.css:156 */
.lore-panel {
  border-bottom: 1px solid var(--border);
  background: color-mix(in srgb, var(--recess) 60%, transparent);
}
/* 07-message-extras.css:168 */
.lore-title {
  color: var(--magenta);
  text-shadow: var(--glow-text-m);
}
/* 07-message-extras.css:176 */
.lore-title::before {
  color: var(--magenta-dim);
  text-shadow: none;
}
/* 07-message-extras.css:177 */
.lore-token-count {
  color: var(--cyan-dim);
}
/* 07-message-extras.css:182 */
.lore-editor {
  background: var(--black);
  border: 1px solid var(--border);
  color: var(--cyan-bright);
  box-shadow: inset 0 0 10px color-mix(in srgb, var(--black-pure) 80%, transparent);
}
/* 07-message-extras.css:197 */
.lore-editor:focus {
  border-color: var(--cyan-bright);
  box-shadow: var(--glow-cyan);
}
/* 07-message-extras.css:198 */
.lore-editor::placeholder {
  color: color-mix(in srgb, var(--cyan-bright) max(25%, var(--text-alpha-floor)), transparent);
}

/* ===== 08-pickers.css ===== */
/* 08-pickers.css:15 */
.color-row label.color-label {
  color: var(--cyan-mid);
  text-shadow: none;
}
/* 08-pickers.css:31 */
input[type="color"].color-swatch {
  border: 1px solid var(--border);
  background: var(--black);
}
/* 08-pickers.css:55 */
.color-preview-text {
  background: color-mix(in srgb, var(--recess) 40%, transparent);
  border: 1px solid var(--border);
}
/* 08-pickers.css:65 */
.messages {
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

/* ===== 09-dashboard.css ===== */
/* 09-dashboard.css:24 */
.landing-title {
  color: var(--white);
  text-shadow: var(--glow-text-c);
}
/* 09-dashboard.css:34 */
.landing-subtitle {
  color: var(--cyan-dim);
}
/* 09-dashboard.css:42 */
.landing-status-ok {
  color: var(--green-neon);
  text-shadow: 0 0 6px color-mix(in srgb, var(--green-neon) 50%, transparent);
}
/* 09-dashboard.css:43 */
.landing-status-err {
  color: var(--red-neon);
  text-shadow: var(--glow-red);
}
/* 09-dashboard.css:45 */
.landing-offline-details {
  color: var(--cyan-dim);
}
/* 09-dashboard.css:47 */
.landing-offline-details code {
  background: color-mix(in srgb, var(--white-pure) 3%, transparent);
  border: 1px solid var(--border);
  color: var(--red-neon);
}
/* 09-dashboard.css:51 */
.landing-section {
  border: 1px solid var(--border);
  background: color-mix(in srgb, var(--white-pure) 1%, transparent);
}
/* 09-dashboard.css:59 */
.landing-section-header {
  background: color-mix(in srgb, var(--cyan-bright) 4%, transparent);
  border-bottom: 1px solid var(--border);
  color: var(--cyan-bright);
}
/* 09-dashboard.css:73 */
.landing-tag {
  border: 1px solid var(--magenta-dim);
  color: var(--magenta);
  background: color-mix(in srgb, var(--magenta) 7%, transparent);
}
/* 09-dashboard.css:83 */
.landing-empty {
  color: var(--cyan-dim);
}
/* 09-dashboard.css:90 */
.landing-hint {
  color: var(--cyan-dim);
}
/* 09-dashboard.css:101 */
.landing-sched-list {
  background: linear-gradient(var(--surface) 20%, transparent)          center top    / 100% 36px,
    linear-gradient(transparent,   var(--surface) 80%)        center bottom / 100% 36px,
    radial-gradient(farthest-side at 50% 0 in srgb,   color-mix(in srgb, var(--recess) 40%, transparent), transparent) center top    / 100% 10px,
    radial-gradient(farthest-side at 50% 100% in srgb,color-mix(in srgb, var(--recess) 40%, transparent), transparent) center bottom / 100% 10px;
  background-repeat: no-repeat;
  background-attachment: local, local, scroll, scroll;
}
/* 09-dashboard.css:118 */
.landing-sched-item {
  border-bottom: 1px solid color-mix(in srgb, var(--white-pure) 3%, transparent);
  border-left: 3px solid transparent;
}
/* 09-dashboard.css:129 */
.landing-sched-item:last-child {
  border-bottom: none;
}
/* 09-dashboard.css:130 */
.landing-sched-item:hover {
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
}
/* 09-dashboard.css:131 */
.landing-sched-active {
  border-left-color: var(--green-neon);
}
/* 09-dashboard.css:132 */
.landing-sched-done {
  border-left-color: var(--cyan-dim);
}
/* 09-dashboard.css:134 */
.landing-sched-time {
  color: var(--cyan-bright);
  text-shadow: var(--glow-text-c);
}
/* 09-dashboard.css:141 */
.landing-sched-type {
  color: var(--green-neon);
  background: color-mix(in srgb, var(--green-neon) 8%, transparent);
  border: 1px solid var(--green-dim);
}
/* 09-dashboard.css:150 */
.landing-sched-thread {
  color: var(--magenta);
}
/* 09-dashboard.css:158 */
.landing-sched-prompt {
  color: var(--cyan-dim);
}
/* 09-dashboard.css:169 */
.landing-char-list {
  background: linear-gradient(var(--surface) 20%, transparent)          center top    / 100% 36px,
    linear-gradient(transparent,   var(--surface) 80%)        center bottom / 100% 36px,
    radial-gradient(farthest-side at 50% 0 in srgb,   color-mix(in srgb, var(--recess) 40%, transparent), transparent) center top    / 100% 10px,
    radial-gradient(farthest-side at 50% 100% in srgb,color-mix(in srgb, var(--recess) 40%, transparent), transparent) center bottom / 100% 10px;
  background-repeat: no-repeat;
  background-attachment: local, local, scroll, scroll;
}
/* 09-dashboard.css:183 */
.landing-char-card {
  border-bottom: 1px solid color-mix(in srgb, var(--white-pure) 3%, transparent);
  border-left: 3px solid transparent;
}
/* 09-dashboard.css:193 */
.landing-char-card:last-child {
  border-bottom: none;
}
/* 09-dashboard.css:194 */
.landing-char-card:hover {
  background: color-mix(in srgb, var(--magenta) 5%, transparent);
}
/* 09-dashboard.css:195 */
.landing-char-active {
  border-left-color: var(--magenta);
  background: color-mix(in srgb, var(--magenta) 4%, transparent);
}
/* 09-dashboard.css:200 */
.landing-preset-card {
  border-bottom: 1px solid color-mix(in srgb, var(--white-pure) 3%, transparent);
  border-left: 3px solid transparent;
}
/* 09-dashboard.css:209 */
.landing-preset-card:last-child {
  border-bottom: none;
}
/* 09-dashboard.css:211 */
.landing-char-avatar {
  border: 2px solid var(--border);
  background: var(--black);
  color: var(--magenta);
  box-shadow: inset 0 0 10px color-mix(in srgb, var(--black-pure) 80%, transparent), 0 0 8px color-mix(in srgb, var(--magenta) 18%, transparent);
}
/* 09-dashboard.css:241 */
.landing-char-name {
  color: var(--white);
}
/* 09-dashboard.css:248 */
.landing-char-desc {
  color: var(--cyan-dim);
}
/* 09-dashboard.css:257 */
.landing-char-badge {
  border: 1px solid var(--magenta-dim);
  color: var(--magenta);
  background: color-mix(in srgb, var(--magenta) 12%, transparent);
  text-shadow: var(--glow-text-m);
}
/* 09-dashboard.css:268 */
.landing-preset-badge {
  border: 1px solid var(--border);
  color: var(--cyan-dim);
}
/* 09-dashboard.css:277 */
.landing-preset-badge-install {
  border-color: var(--green-dim);
  color: var(--green-neon);
  background: color-mix(in srgb, var(--green-neon) 8%, transparent);
}
/* 09-dashboard.css:282 */
.landing-preset-badge-update {
  border-color: var(--magenta-dim);
  color: var(--magenta);
  background: color-mix(in srgb, var(--magenta) 10%, transparent);
}
/* 09-dashboard.css:290 */
.landing-preset-installable:hover {
  background: color-mix(in srgb, var(--green-neon) 5%, transparent);
}

/* ===== 10-responsive.css ===== */
@media (max-width: 700px) {
  /* 10-responsive.css:118 */
  .message .message-actions {
    border-top: 1px solid color-mix(in srgb, var(--white-pure) 5%, transparent);
  }
  /* 10-responsive.css:167 */
  .landing-sched-list {
    background: none;
  }
  /* 10-responsive.css:168 */
  .landing-char-list {
    background: none;
  }
  /* 10-responsive.css:226 */
  .modal {
    border-bottom: none;
  }
}

/* ===== 11-panels.css ===== */
/* 11-panels.css:18 */
.ext-warning-box {
  border: 1px solid color-mix(in srgb, var(--lit-ffa500) 30%, transparent);
  border-left: 3px solid var(--orange);
  background: color-mix(in srgb, var(--orange) 6%, transparent);
  color: color-mix(in srgb, var(--lit-ffc864) max(90%, var(--text-alpha-floor)), transparent);
}
/* 11-panels.css:36 */
.ext-warning-box strong {
  color: var(--lit-ffb347);
}
/* 11-panels.css:57 */
.ext-toggle-label {
  color: var(--cyan-bright);
}
/* 11-panels.css:66 */
.ext-section {
  border: 1px solid var(--border);
}
/* 11-panels.css:72 */
.ext-section-header {
  background: color-mix(in srgb, var(--cyan-bright) 4%, transparent);
  border-bottom: 1px solid var(--border);
  color: var(--cyan-bright);
}
/* 11-panels.css:92 */
.mod-row {
  border: 1px solid var(--border);
  background: color-mix(in srgb, var(--cyan-bright) 2%, transparent);
}
/* 11-panels.css:103 */
.mod-row.mod-on {
  border-color: var(--cyan-dim);
}
/* 11-panels.css:106 */
.mod-name {
  color: var(--cyan-bright);
}
/* 11-panels.css:107 */
.mod-meta {
  color: var(--cyan-dim);
}
/* 11-panels.css:108 */
.mod-error {
  color: var(--red, #ff4466);
}
/* 11-panels.css:110 */
.mods-note-error {
  color: var(--red, #ff4466) !important;
}
/* 11-panels.css:119 */
.ext-code-area {
  background: var(--black) !important;
  border-color: var(--border) !important;
  color: var(--cyan-mid) !important;
}
/* 11-panels.css:130 */
.ext-code-area:focus {
  color: var(--cyan-bright) !important;
  border-color: var(--cyan-dim) !important;
}
/* 11-panels.css:134 */
.ext-code-area::placeholder {
  color: color-mix(in srgb, var(--cyan-bright) max(20%, var(--text-alpha-floor)), transparent) !important;
}
/* 11-panels.css:140 */
.ext-status-panel {
  border: 1px solid var(--border);
}
/* 11-panels.css:146 */
.ext-status-header {
  background: color-mix(in srgb, var(--white-pure) 2%, transparent);
  border-bottom: 1px solid var(--border);
  color: var(--cyan-dim);
}
/* 11-panels.css:157 */
.ext-status-empty {
  color: var(--cyan-dim);
}
/* 11-panels.css:164 */
.ext-status-item {
  border-bottom: 1px solid color-mix(in srgb, var(--white-pure) 3%, transparent);
}
/* 11-panels.css:172 */
.ext-status-item:last-child {
  border-bottom: none;
}
/* 11-panels.css:173 */
.ext-status-type {
  color: var(--green-neon);
}
/* 11-panels.css:180 */
.ext-status-src {
  color: var(--cyan-dim);
}
/* 11-panels.css:200 */
.data-mgmt-label {
  color: var(--cyan-bright);
}
/* 11-panels.css:217 */
.data-import-ok {
  background: color-mix(in srgb, var(--green-neon) 8%, transparent);
  border: 1px solid var(--green-dim);
  color: var(--green-neon);
}
/* 11-panels.css:222 */
.data-import-err {
  background: color-mix(in srgb, var(--red-neon) 8%, transparent);
  border: 1px solid var(--red-neon);
  color: var(--red-neon);
}
/* 11-panels.css:229 */
.data-section {
  border: 1px solid var(--border);
}
/* 11-panels.css:235 */
.data-section-header {
  background: color-mix(in srgb, var(--cyan-bright) 4%, transparent);
  border-bottom: 1px solid var(--border);
  color: var(--cyan-bright);
}
/* 11-panels.css:314 */
.endorsed-row .mod-name a {
  color: inherit;
}
/* 11-panels.css:315 */
.endorsed-row.endorsed-installed {
  border-color: var(--cyan-dim);
}
/* 11-panels.css:316 */
.endorsed-adult-cover {
  border: 1px dashed var(--border, color-mix(in srgb, var(--cyan-bright) 25%, transparent));
  color: var(--cyan-dim);
}
/* 11-panels.css:325 */
.mod-badge {
  border: 1px solid currentColor;
  color: var(--magenta);
}
/* 11-panels.css:336 */
.mod-badge.mod-badge-update {
  color: var(--green-neon);
}
/* 11-panels.css:339 */
#mod-notice {
  background: color-mix(in srgb, var(--lit-0a0a0f) 97%, transparent);
  box-shadow: 0 6px 24px color-mix(in srgb, var(--black-pure) 60%, transparent);
  color: color-mix(in srgb, var(--white) max(95%, var(--text-alpha-floor)), transparent);
}

/* ===== 12-organisation.css ===== */
/* 12-organisation.css:9 */
.thread-search-wrap {
  background: var(--black);
  border: 1px solid var(--border);
}
/* 12-organisation.css:19 */
.thread-search-wrap:focus-within {
  border-color: var(--cyan-dim);
  box-shadow: 0 0 6px color-mix(in srgb, var(--cyan-bright) 15%, transparent);
}
/* 12-organisation.css:23 */
.thread-search-icon {
  color: var(--cyan-dim);
}
/* 12-organisation.css:31 */
.thread-search-input {
  background: transparent;
  border: none;
  color: var(--cyan-bright);
}
/* 12-organisation.css:43 */
.thread-search-input::placeholder {
  color: color-mix(in srgb, var(--cyan-bright) max(25%, var(--text-alpha-floor)), transparent);
}
/* 12-organisation.css:44 */
.thread-search-clear {
  background: none;
  border: none;
  color: var(--cyan-dim);
}
/* 12-organisation.css:57 */
.thread-search-clear:hover {
  color: var(--red-neon);
}
/* 12-organisation.css:73 */
.folder-hdr {
  color: var(--cyan-mid);
}
/* 12-organisation.css:88 */
.folder-hdr:hover {
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
}
/* 12-organisation.css:89 */
.folder-chevron {
  color: var(--cyan-dim);
}
/* 12-organisation.css:98 */
.folder-count {
  color: var(--cyan-dim);
  background: color-mix(in srgb, var(--cyan-bright) 8%, transparent);
  border: 1px solid var(--border);
}
/* 12-organisation.css:115 */
.folder-btn {
  background: none;
  border: none;
  color: var(--cyan-dim);
}
/* 12-organisation.css:127 */
.folder-btn:hover {
  color: var(--cyan-bright);
  background: color-mix(in srgb, var(--cyan-bright) 12%, transparent);
}
/* 12-organisation.css:128 */
.folder-btn.folder-del:hover {
  background: color-mix(in srgb, var(--red-neon) 10%, transparent);
}
/* 12-organisation.css:134 */
.folder-empty {
  color: var(--cyan-dim);
}
/* 12-organisation.css:143 */
.pinned-hdr {
  color: var(--magenta);
  background: color-mix(in srgb, var(--magenta) 4%, transparent) !important;
}
/* 12-organisation.css:154 */
.unfiled-label {
  color: var(--cyan-dim);
}
/* 12-organisation.css:164 */
.new-folder-btn {
  background: none;
  border: 1px dashed var(--border);
  color: var(--cyan-dim);
}
/* 12-organisation.css:181 */
.new-folder-btn:hover {
  border-color: var(--cyan-dim);
  color: var(--cyan-bright);
  background: color-mix(in srgb, var(--cyan-bright) 4%, transparent);
}
/* 12-organisation.css:195 */
.sidebar-popover {
  background: var(--elevated);
  border: 1px solid var(--cyan-dim);
  box-shadow: 0 6px 24px color-mix(in srgb, var(--black-pure) 80%, transparent), 0 0 0 1px color-mix(in srgb, var(--cyan-bright) 8%, transparent);
}
/* 12-organisation.css:210 */
.pop-item {
  background: none;
  border: none;
  border-bottom: 1px solid var(--border);
  color: var(--cyan-mid);
}
/* 12-organisation.css:226 */
.pop-item:last-child {
  border-bottom: none;
}
/* 12-organisation.css:227 */
.pop-item:hover {
  background: color-mix(in srgb, var(--cyan-bright) 8%, transparent);
  color: var(--white);
}
/* 12-organisation.css:228 */
.pop-item.pop-item-active {
  color: var(--cyan-bright);
  background: color-mix(in srgb, var(--cyan-bright) 6%, transparent);
}
/* 12-organisation.css:233 */
.pop-hint {
  color: var(--cyan-dim);
  border-top: 1px solid var(--border);
}
/* 12-organisation.css:243 */
.pop-label {
  color: var(--magenta);
}
/* 12-organisation.css:251 */
.pop-empty {
  color: var(--cyan-dim);
}
/* 12-organisation.css:261 */
.pop-tag-sug {
  border-style: dashed;
}
/* 12-organisation.css:274 */
.pop-tag-input {
  background: var(--black);
  border: 1px solid var(--border);
  color: var(--cyan-bright);
}
/* 12-organisation.css:286 */
.pop-tag-input:focus {
  border-color: var(--cyan-dim);
}
/* 12-organisation.css:287 */
.pop-tag-input::placeholder {
  color: color-mix(in srgb, var(--cyan-bright) max(25%, var(--text-alpha-floor)), transparent);
}
/* 12-organisation.css:288 */
.pop-add-btn {
  background: color-mix(in srgb, var(--cyan-bright) 8%, transparent);
  border: 1px solid var(--cyan-dim);
  color: var(--cyan-bright);
}
/* 12-organisation.css:301 */
.pop-add-btn:hover {
  background: var(--cyan-bright);
  color: var(--black);
}
/* 12-organisation.css:317 */
.branch-origin-bar {
  background: color-mix(in srgb, var(--magenta) 7%, transparent);
  border: 1px solid color-mix(in srgb, var(--magenta) 25%, transparent);
  border-left: 3px solid var(--magenta);
  color: var(--magenta);
}
/* 12-organisation.css:335 */
.branch-origin-icon {
  filter: drop-shadow(0 0 4px color-mix(in srgb, var(--magenta) 50%, transparent));
}
/* 12-organisation.css:341 */
.branch-origin-label {
  color: color-mix(in srgb, var(--magenta) max(80%, var(--text-alpha-floor)), transparent);
}
/* 12-organisation.css:348 */
.branch-origin-link {
  background: none;
  border: none;
  color: var(--cyan-bright);
}
/* 12-organisation.css:360 */
.branch-origin-link:hover {
  color: var(--white);
  text-shadow: var(--glow-text-c);
}
/* 12-organisation.css:374 */
.branch-nav-btn {
  background: color-mix(in srgb, var(--magenta) 12%, transparent);
  border: 1px solid var(--magenta-dim);
  color: var(--magenta);
}
/* 12-organisation.css:387 */
.branch-nav-btn:hover:not(:disabled) {
  background: var(--magenta);
  color: var(--white);
  box-shadow: var(--glow-magenta);
}
/* 12-organisation.css:397 */
.branch-nav-label {
  color: var(--magenta);
  text-shadow: 0 0 4px color-mix(in srgb, var(--magenta) 40%, transparent);
}
/* 12-organisation.css:407 */
.branch-fork-line {
  color: var(--magenta-dim);
  border-left: 2px solid color-mix(in srgb, var(--magenta) 25%, transparent);
}
/* 12-organisation.css:421 */
.branch-fork-line::before {
  background: color-mix(in srgb, var(--magenta) 35%, transparent);
}
/* 12-organisation.css:432 */
.branch-fork-line-icon {
  color: var(--magenta);
}
/* 12-organisation.css:439 */
.branch-fork-label {
  color: color-mix(in srgb, var(--magenta) max(55%, var(--text-alpha-floor)), transparent);
}
/* 12-organisation.css:446 */
.branch-fork-btn {
  background: color-mix(in srgb, var(--magenta) 8%, transparent);
  border: 1px solid color-mix(in srgb, var(--magenta) 25%, transparent);
  color: var(--magenta);
}
/* 12-organisation.css:462 */
.branch-fork-btn:hover {
  background: var(--magenta);
  color: var(--white);
  box-shadow: var(--glow-magenta);
  border-color: var(--magenta);
}
/* 12-organisation.css:470 */
.msg-action-btn.btn-branch {
  border-color: color-mix(in srgb, var(--magenta) 50%, transparent);
  color: var(--magenta);
}
/* 12-organisation.css:474 */
.msg-action-btn.btn-branch:hover {
  background: var(--magenta);
  box-shadow: var(--glow-magenta);
}
/* 12-organisation.css:482 */
.thread-branch-badge {
  color: var(--magenta);
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--magenta) 50%, transparent));
}
/* 12-organisation.css:494 */
.thread-gen-badge {
  color: var(--green-neon, #7fd97f);
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--green-neon) 55%, transparent));
}
/* 12-organisation.css:507 */
.thread-fork-count {
  color: var(--magenta);
  background: color-mix(in srgb, var(--magenta) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--magenta) 30%, transparent);
}

/* ===== 13-components.css ===== */
/* 13-components.css:7 */
.cot-block {
  border: 1px solid color-mix(in srgb, var(--white-pure) 8%, transparent);
  background: color-mix(in srgb, var(--white-pure) 2%, transparent);
}
/* 13-components.css:15 */
.cot-block.cot-active {
  border-color: color-mix(in srgb, var(--green-alt) 20%, transparent);
  background: color-mix(in srgb, var(--green-alt) 3%, transparent);
}
/* 13-components.css:19 */
.cot-summary {
  color: color-mix(in srgb, var(--white-pure) max(50%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:39 */
.cot-active .cot-summary {
  color: color-mix(in srgb, var(--green-alt) max(70%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:42 */
.cot-content {
  color: color-mix(in srgb, var(--white-pure) max(40%, var(--text-alpha-floor)), transparent);
  border-top: 1px solid color-mix(in srgb, var(--white-pure) 5%, transparent);
}
/* 13-components.css:56 */
.tool-block {
  border: 1px solid color-mix(in srgb, var(--white-pure) 8%, transparent);
  background: color-mix(in srgb, var(--white-pure) 2%, transparent);
}
/* 13-components.css:64 */
.tool-summary {
  color: color-mix(in srgb, var(--white-pure) max(50%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:78 */
.tool-content {
  color: color-mix(in srgb, var(--white-pure) max(55%, var(--text-alpha-floor)), transparent);
  border-top: 1px solid color-mix(in srgb, var(--white-pure) 5%, transparent);
}
/* 13-components.css:88 */
.tool-call-name {
  color: color-mix(in srgb, var(--white-pure) max(70%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:90 */
.tool-call pre {
  background: color-mix(in srgb, var(--recess) 25%, transparent);
}
/* 13-components.css:101 */
.tool-call-error .tool-call-result {
  color: var(--red, #ff6b6b);
}
/* 13-components.css:113 */
.lore-divider {
  color: color-mix(in srgb, var(--white-pure) max(40%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:125 */
.lore-divider::before,
.lore-divider::after {
  background: linear-gradient(to right in srgb,
    color-mix(in srgb, var(--white-pure) 0%, transparent) 0%,
    color-mix(in srgb, var(--white-pure) 18%, transparent) 50%,
    color-mix(in srgb, var(--white-pure) 0%, transparent) 100%);
}
/* 13-components.css:140 */
.macro-row {
  border-bottom: 1px solid color-mix(in srgb, var(--white-pure) 4%, transparent);
}
/* 13-components.css:148 */
.macro-row:last-child {
  border-bottom: none;
}
/* 13-components.css:149 */
.macro-trigger {
  color: var(--green-neon, #00ff41);
}
/* 13-components.css:157 */
.macro-preview {
  color: color-mix(in srgb, var(--cyan-bright) max(45%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:180 */
.carousel-toggle-label {
  color: var(--cyan-dim, color-mix(in srgb, var(--cyan-bright) max(50%, var(--text-alpha-floor)), transparent));
}
/* 13-components.css:185 */
.carousel-toggle-label.active {
  color: var(--cyan-mid, color-mix(in srgb, var(--cyan-bright) max(75%, var(--text-alpha-floor)), transparent));
}
/* 13-components.css:188 */
.carousel-body {
  border: 1px solid color-mix(in srgb, var(--cyan-bright) 15%, transparent);
  background: color-mix(in srgb, var(--cyan-bright) 3%, transparent);
}
/* 13-components.css:199 */
.carousel-mode-row {
  color: color-mix(in srgb, var(--white-pure) max(50%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:207 */
.carousel-mode-row label {
  color: color-mix(in srgb, var(--white-pure) max(60%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:216 */
.carousel-counter {
  color: color-mix(in srgb, var(--cyan-bright) max(40%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:224 */
input[type="range"] {
  background: color-mix(in srgb, var(--white-pure) 10%, transparent);
}
/* 13-components.css:234 */
input[type="range"]::-webkit-slider-thumb {
  border: 2px solid color-mix(in srgb, var(--recess) 50%, transparent);
}
/* 13-components.css:244 */
input[type="range"]::-moz-range-thumb {
  border: 2px solid color-mix(in srgb, var(--recess) 50%, transparent);
}
/* 13-components.css:260 */
.header-model-label {
  color: color-mix(in srgb, var(--green-alt) max(50%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:269 */
#header-model-select {
  color: color-mix(in srgb, var(--cyan-bright) max(85%, var(--text-alpha-floor)), transparent);
  background: transparent;
  border: 1px solid color-mix(in srgb, var(--cyan-bright) 18%, transparent);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='rgba(0,243,255,0.4)'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 5px center;
}
/* 13-components.css:288 */
#header-model-select:hover {
  border-color: color-mix(in srgb, var(--cyan-bright) 45%, transparent);
  color: var(--cyan-bright);
}
/* 13-components.css:292 */
#header-model-select option {
  background: var(--lit-0a0a0f);
  color: color-mix(in srgb, var(--cyan-bright) max(85%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:298 */
.recovery-notice {
  border-bottom: 1px solid color-mix(in srgb, var(--amber) 35%, transparent);
  background: color-mix(in srgb, var(--amber) 7%, transparent);
  color: color-mix(in srgb, var(--amber) max(95%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:311 */
.recovery-notice-close {
  background: none;
  border: none;
  color: inherit;
}
/* 13-components.css:328 */
#data-btn.has-recovery {
  border-color: color-mix(in srgb, var(--amber) 55%, transparent);
}
/* 13-components.css:329 */
#data-btn.has-recovery::after {
  background: color-mix(in srgb, var(--amber) 95%, transparent);
}
/* 13-components.css:341 */
#model-switch-toast {
  background: color-mix(in srgb, var(--lit-0a0a0f) 96%, transparent);
  border: 1px solid color-mix(in srgb, var(--amber) 40%, transparent);
  color: color-mix(in srgb, var(--amber) max(90%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:360 */
#model-switch-toast.t-info {
  border-color: color-mix(in srgb, var(--cyan-bright) 50%, transparent);
  color: color-mix(in srgb, var(--cyan-bright) max(95%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:361 */
#model-switch-toast.t-ok {
  border-color: color-mix(in srgb, var(--green-alt) 50%, transparent);
  color: color-mix(in srgb, var(--green-alt) max(95%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:362 */
#model-switch-toast.t-warn {
  border-color: color-mix(in srgb, var(--amber) 50%, transparent);
  color: color-mix(in srgb, var(--amber) max(95%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:363 */
#model-switch-toast.t-err {
  border-color: color-mix(in srgb, var(--lit-ff5050) 60%, transparent);
  color: color-mix(in srgb, var(--lit-ff7878) max(95%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:369 */
.header-model-wrap.swapping .header-model-label {
  color: color-mix(in srgb, var(--cyan-bright) max(70%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:374 */
.code-block {
  border: 1px solid var(--border);
}
/* 13-components.css:380 */
.code-block-header {
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
  border-bottom: 1px solid var(--border);
}
/* 13-components.css:394 */
.code-lang {
  color: var(--cyan-dim);
}
/* 13-components.css:401 */
.code-block pre {
  border: none;
  border-left: 2px solid var(--magenta);
}
/* 13-components.css:433 */
#follow-bottom-btn {
  background: color-mix(in srgb, var(--black) 86%, transparent);
  border: 1px solid var(--cyan-dim);
  color: var(--cyan-bright);
  box-shadow: 0 6px 20px color-mix(in srgb, var(--black-pure) 55%, transparent), var(--glow-cyan);
}
/* 13-components.css:470 */
#follow-bottom-btn:hover {
  border-color: var(--cyan-bright);
  box-shadow: 0 6px 24px color-mix(in srgb, var(--black-pure) 60%, transparent),
              0 0 14px color-mix(in srgb, var(--cyan-bright) 50%, transparent);
}
/* 13-components.css:495 */
.attach-btn {
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
  border: 1px solid var(--border);
  color: var(--cyan-dim);
}
/* 13-components.css:508 */
.attach-btn:hover {
  border-color: var(--cyan-bright);
  color: var(--cyan-bright);
  box-shadow: var(--glow-cyan);
}
/* 13-components.css:509 */
.attach-btn.has-files {
  border-color: var(--magenta);
  color: var(--magenta);
  box-shadow: var(--glow-magenta);
}
/* 13-components.css:519 */
.attach-chip {
  background: color-mix(in srgb, var(--cyan-bright) 6%, transparent);
  border: 1px solid var(--cyan-dim);
  color: var(--cyan-mid);
}
/* 13-components.css:531 */
.attach-chip.attach-chip-img {
  border-color: var(--magenta-dim);
  background: color-mix(in srgb, var(--magenta) 6%, transparent);
}
/* 13-components.css:532 */
.attach-chip.attach-chip-skip {
  border-color: var(--red-neon);
  background: color-mix(in srgb, var(--red-neon) 5%, transparent);
}
/* 13-components.css:540 */
.attach-chip-meta {
  color: var(--cyan-dim);
}
/* 13-components.css:541 */
.attach-chip-x {
  border: none;
  background: none;
  color: var(--red-neon);
}
/* 13-components.css:553 */
.attach-chip-x:hover {
  text-shadow: var(--glow-red);
}
/* 13-components.css:557 */
.msg-attach-chip {
  background: color-mix(in srgb, var(--recess) 35%, transparent);
  border: 1px solid var(--border);
  color: var(--cyan-dim);
}
/* 13-components.css:568 */
.msg-attach-thumb {
  border: 1px solid var(--border);
}
/* 13-components.css:571 */
#drop-overlay {
  background: color-mix(in srgb, var(--black) 82%, transparent);
}
/* 13-components.css:583 */
.drop-overlay-inner {
  border: 2px dashed var(--cyan-bright);
  background: color-mix(in srgb, var(--cyan-bright) 4%, transparent);
  box-shadow: var(--glow-cyan);
}
/* 13-components.css:593 */
.drop-overlay-text {
  color: var(--white);
  text-shadow: var(--glow-text-c);
}
/* 13-components.css:601 */
.drop-overlay-sub {
  color: var(--cyan-dim);
}
/* 13-components.css:610 */
.code-copy-btn.code-copy-ok {
  border-color: var(--green-neon);
  color: var(--green-neon);
}
/* 13-components.css:611 */
.code-copy-btn.code-copy-err {
  border-color: var(--red-neon);
  color: var(--red-neon);
}
/* 13-components.css:633 */
.ext-entry {
  border: 1px solid var(--border);
  border-left: 3px solid var(--cyan-dim);
  background: color-mix(in srgb, var(--cyan-bright) 2%, transparent);
}
/* 13-components.css:641 */
.ext-entry.ext-entry-script {
  border-left-color: var(--magenta-dim);
  background: color-mix(in srgb, var(--magenta) 2%, transparent);
}
/* 13-components.css:648 */
.ext-entry-enabled-wrap {
  color: var(--cyan-dim);
}
/* 13-components.css:665 */
.ext-entry-name {
  background: var(--black);
  border: 1px solid var(--border);
  color: var(--cyan-bright);
}
/* 13-components.css:679 */
.ext-entry-url {
  background: var(--black);
  border: 1px solid var(--border);
  color: var(--cyan-bright);
}
/* 13-components.css:691 */
.ext-entry-name:focus,
.ext-entry-url:focus {
  border-color: var(--cyan-bright);
  box-shadow: var(--glow-cyan);
}
/* 13-components.css:697 */
.ext-entry-name::placeholder,
.ext-entry-url::placeholder {
  color: color-mix(in srgb, var(--cyan-bright) max(25%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:703 */
.ext-entry-empty {
  color: var(--cyan-dim);
}
/* 13-components.css:720 */
.catalog-entry {
  border: 1px solid var(--border);
  background: color-mix(in srgb, var(--cyan-bright) 2%, transparent);
}
/* 13-components.css:732 */
.catalog-entry-name {
  color: var(--cyan-bright);
}
/* 13-components.css:737 */
.catalog-entry-meta {
  color: var(--cyan-dim);
}
/* 13-components.css:749 */
.catalog-check-note {
  color: var(--cyan-dim);
}
/* 13-components.css:750 */
.catalog-check-note[data-tone="ok"] {
  color: var(--green-neon);
}
/* 13-components.css:751 */
.catalog-check-note[data-tone="err"] {
  color: var(--red-neon);
}
/* 13-components.css:755 */
.catalog-entry-note {
  color: var(--amber, #ffaa00);
}
/* 13-components.css:760 */
.catalog-tier {
  color: var(--magenta);
}
/* 13-components.css:772 */
.catalog-tier-blurb {
  color: color-mix(in srgb, var(--white-pure) max(45%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:782 */
.dl-bar {
  background: var(--black);
  border: 1px solid var(--border);
}
/* 13-components.css:790 */
.dl-bar > i {
  background: var(--cyan-bright);
}
/* 13-components.css:827 */
.sync-target-row em {
  color: var(--text-dim);
}
/* 13-components.css:835 */
.sync-profile-name input {
  color: var(--white);
  background: var(--surface-2);
  border: 1px solid var(--border);
}
/* 13-components.css:846 */
.sync-profile-name input:focus {
  border-color: var(--cyan-dim);
}
/* 13-components.css:847 */
.sync-profile-name input[aria-invalid="true"] {
  border-color: var(--red-neon);
}
/* 13-components.css:849 */
.sync-target-status {
  color: var(--text-dim);
}
/* 13-components.css:856 */
.sync-target-status[data-tone="ok"] {
  color: var(--green-neon);
}
/* 13-components.css:857 */
.sync-target-status[data-tone="err"] {
  color: var(--red-neon);
}
/* 13-components.css:859 */
.data-section-subhead {
  color: var(--magenta);
}
/* 13-components.css:870 */
.sync-profile-item {
  border: 1px solid var(--border);
  background: var(--surface-2);
}
/* 13-components.css:880 */
.sync-profile-item[data-current="true"] {
  border-color: var(--cyan-dim);
}
/* 13-components.css:881 */
.sync-profile-item .spi-name {
  color: var(--white);
}
/* 13-components.css:886 */
.sync-profile-item .spi-meta {
  color: var(--text-dim);
}
/* 13-components.css:887 */
.sync-profile-item .spi-tag {
  color: var(--cyan-bright);
  border: 1px solid var(--cyan-dim);
}
/* 13-components.css:922 */
.scroll-mode-row em {
  color: var(--text-dim);
}
/* 13-components.css:928 */
.preset-row {
  border: 1px solid var(--border);
  background: var(--surface-2);
}
/* 13-components.css:940 */
.preset-row[data-differs="true"] {
  border-color: var(--magenta);
}
/* 13-components.css:941 */
.preset-row .preset-key {
  color: var(--white);
}
/* 13-components.css:942 */
.preset-row .preset-val {
  color: var(--text-dim);
}
/* 13-components.css:949 */
.preset-note {
  color: var(--text-dim);
}
/* 13-components.css:950 */
.preset-warn {
  border: 1px solid var(--red-neon);
  color: var(--white);
  background: color-mix(in srgb, var(--red-neon) 6%, transparent);
}
/* 13-components.css:961 */
.preset-key-list summary {
  color: var(--magenta);
}
/* 13-components.css:976 */
.about-build {
  border: 1px solid var(--cyan-dim);
  background: color-mix(in srgb, var(--cyan-bright) 4%, transparent);
}
/* 13-components.css:982 */
.about-build-head {
  color: var(--cyan-bright);
}
/* 13-components.css:996 */
.about-build-row span {
  color: color-mix(in srgb, var(--white-pure) max(40%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:997 */
.about-build-row b {
  color: var(--white);
}
/* 13-components.css:1004 */
#about-version {
  color: var(--green-neon);
}
/* 13-components.css:1006 */
.about-build-warn {
  border: 1px solid var(--orange, #ff9500);
  background: color-mix(in srgb, var(--orange) 7%, transparent);
  color: var(--white);
}
/* 13-components.css:1023 */
.about-update {
  border: 1px solid color-mix(in srgb, var(--cyan-bright) 18%, transparent);
  background: color-mix(in srgb, var(--cyan-bright) 3%, transparent);
}
/* 13-components.css:1033 */
.about-update-line {
  color: var(--white);
}
/* 13-components.css:1034 */
.about-update-ok {
  color: var(--green-neon);
}
/* 13-components.css:1035 */
.about-update-warn {
  color: var(--amber, #ffaa00);
}
/* 13-components.css:1036 */
.about-update-error {
  color: var(--red-neon);
}
/* 13-components.css:1037 */
.about-update-notes {
  color: color-mix(in srgb, var(--white-pure) max(55%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:1064 */
.standdown-row input {
  color: var(--white);
  background: var(--surface-2);
  border: 1px solid var(--border);
}
/* 13-components.css:1075 */
.standdown-row input:focus {
  border-color: var(--cyan-dim);
}
/* 13-components.css:1076 */
.standdown-row span {
  color: var(--text-dim);
}
/* 13-components.css:1078 */
.standdown-status {
  color: var(--text-dim);
}
/* 13-components.css:1085 */
.standdown-status[data-tone="ok"] {
  color: var(--green-neon);
}
/* 13-components.css:1086 */
.standdown-status[data-tone="err"] {
  color: var(--red-neon);
}
/* 13-components.css:1091 */
#privacy-embed {
  color: var(--green-dim);
}
/* 13-components.css:1092 */
#privacy-embed.privacy-embed-off {
  color: var(--text-dim);
}
/* 13-components.css:1096 */
.config-file-path {
  color: var(--cyan-mid);
}
/* 13-components.css:1097 */
.config-file-path code {
  color: var(--cyan-bright);
}
/* 13-components.css:1116 */
.tip-btn {
  border: 1px solid var(--cyan-dim);
  background: transparent;
  color: var(--cyan-bright);
}
/* 13-components.css:1127 */
.tip-btn:hover, .tip-btn.tip-open {
  background: color-mix(in srgb, var(--cyan-bright) 12%, transparent);
  border-color: var(--cyan-bright);
}
/* 13-components.css:1130 */
#tip-pop {
  background: var(--elevated, #0b0f14);
  border: 1px solid var(--cyan-dim);
  box-shadow: 0 6px 24px color-mix(in srgb, var(--black-pure) 75%, transparent), 0 0 0 1px color-mix(in srgb, var(--cyan-bright) 8%, transparent);
  color: var(--cyan-mid, #9fe8ef);
}
/* 13-components.css:1143 */
#tip-pop strong, #tip-pop b {
  color: var(--cyan-bright);
}
/* 13-components.css:1148 */
#undo-toast {
  background: color-mix(in srgb, var(--lit-0a0a0f) 97%, transparent);
  border: 1px solid color-mix(in srgb, var(--cyan-bright) 50%, transparent);
  box-shadow: 0 6px 24px color-mix(in srgb, var(--black-pure) 60%, transparent);
  color: color-mix(in srgb, var(--white) max(95%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:1173 */
.undo-toast-btn {
  color: var(--black, #020205);
  background: var(--cyan-bright, #00f3ff);
  border: none;
}
/* 13-components.css:1187 */
.undo-toast-bar {
  background: var(--cyan-mid, #00b8ff);
}
/* 13-components.css:1201 */
.mcp-note {
  color: var(--cyan-mid);
}
/* 13-components.css:1204 */
.mcp-empty {
  color: color-mix(in srgb, var(--white) max(55%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:1205 */
.mcp-server {
  border: 1px solid color-mix(in srgb, var(--cyan-bright) 15%, transparent);
  border-left: 3px solid var(--cyan-dim);
  background: color-mix(in srgb, var(--recess) 20%, transparent);
}
/* 13-components.css:1214 */
.mcp-server[data-state="off"] {
  border-left-color: color-mix(in srgb, var(--white-pure) 18%, transparent);
}
/* 13-components.css:1215 */
.mcp-server[data-state="ready"] {
  border-left-color: var(--green-neon);
}
/* 13-components.css:1216 */
.mcp-server[data-state="failed"] {
  border-left-color: var(--red-neon);
}
/* 13-components.css:1218 */
.mcp-server-name {
  color: var(--cyan-bright);
}
/* 13-components.css:1219 */
.mcp-server-state {
  color: color-mix(in srgb, var(--white) max(55%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:1220 */
.mcp-server[data-state="ready"] .mcp-server-state {
  color: var(--green-neon);
}
/* 13-components.css:1221 */
.mcp-server[data-state="failed"] .mcp-server-state {
  color: var(--red-neon);
}
/* 13-components.css:1222 */
.mcp-server-cmd {
  color: var(--cyan-mid);
}
/* 13-components.css:1223 */
.mcp-server-env, .mcp-server-info {
  color: color-mix(in srgb, var(--white) max(55%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:1224 */
.mcp-server-warn, .mcp-warn {
  color: var(--magenta);
}
/* 13-components.css:1226 */
.mcp-server-detail {
  color: var(--red-neon);
}
/* 13-components.css:1228 */
.mcp-tools {
  border-top: 1px dashed color-mix(in srgb, var(--cyan-bright) 15%, transparent);
}
/* 13-components.css:1230 */
.mcp-tool-name {
  color: var(--cyan-bright);
}
/* 13-components.css:1231 */
.mcp-tool-ro {
  color: var(--green-dim);
}
/* 13-components.css:1232 */
.mcp-tool-desc {
  color: color-mix(in srgb, var(--white) max(55%, var(--text-alpha-floor)), transparent);
}
/* 13-components.css:1233 */
.mcp-form {
  border: 1px dashed color-mix(in srgb, var(--cyan-bright) 25%, transparent);
}
/* 13-components.css:1252 */
.recover-item {
  border: 1px solid var(--border);
  background: var(--surface-2);
}
/* 13-components.css:1263 */
.recover-item .ri-name {
  color: var(--white);
}
/* 13-components.css:1270 */
.recover-item .ri-meta {
  color: var(--text-dim);
}

/* ===== 14-card-code.css ===== */
/* 14-card-code.css:60 */
.card-note-block {
  border-color: color-mix(in srgb, var(--magenta) 28%, transparent);
}
/* 14-card-code.css:61 */
.card-note-block > .cot-summary {
  color: var(--magenta, #d900ff);
}

/* ===== 15-lore-view.css ===== */
/* 15-lore-view.css:13 */
.lore-chip {
  border: 1px solid var(--magenta-dim, #6b0080);
  color: var(--magenta, #d900ff);
  background: color-mix(in srgb, var(--magenta) 7%, transparent);
}
/* 15-lore-view.css:27 */
.lore-chip:hover {
  background: color-mix(in srgb, var(--magenta) 16%, transparent);
  border-color: var(--magenta, #d900ff);
}
/* 15-lore-view.css:40 */
.lore-banner-warn {
  background: color-mix(in srgb, var(--orange) 9%, transparent);
  border-color: var(--orange, #ff9500);
  border-left-color: var(--orange, #ff9500);
  color: var(--orange, #ff9500);
  text-shadow: 0 0 5px color-mix(in srgb, var(--orange) 30%, transparent);
}
/* 15-lore-view.css:55 */
.lore-banner-retry {
  border-style: dashed;
}
/* 15-lore-view.css:76 */
.lore-section-label {
  color: var(--magenta, #d900ff);
}
/* 15-lore-view.css:86 */
.lore-meta {
  color: color-mix(in srgb, var(--white-pure) max(45%, var(--text-alpha-floor)), transparent);
}
/* 15-lore-view.css:92 */
.lore-empty {
  color: color-mix(in srgb, var(--white-pure) max(40%, var(--text-alpha-floor)), transparent);
}
/* 15-lore-view.css:103 */
.lore-summary-text {
  border: 1px solid var(--border, #1a1a40);
  background: color-mix(in srgb, var(--recess) 45%, transparent);
  color: color-mix(in srgb, var(--white-pure) max(85%, var(--text-alpha-floor)), transparent);
}
/* 15-lore-view.css:126 */
.lore-history th {
  color: color-mix(in srgb, var(--white-pure) max(40%, var(--text-alpha-floor)), transparent);
  border-bottom: 1px solid var(--border, #1a1a40);
}
/* 15-lore-view.css:133 */
.lore-history td {
  border-bottom: 1px solid color-mix(in srgb, var(--white-pure) 5%, transparent);
  color: color-mix(in srgb, var(--white-pure) max(70%, var(--text-alpha-floor)), transparent);
}
/* 15-lore-view.css:140 */
.lore-grow {
  color: var(--orange, #ff9500);
}
/* 15-lore-view.css:141 */
.lore-shrink {
  color: var(--green-neon, #00ff73);
}
/* 15-lore-view.css:145 */
.lore-bar {
  background: linear-gradient(90deg,
              var(--magenta-dim, #6b0080), var(--magenta, #d900ff));
}
/* 15-lore-view.css:154 */
.lore-warn {
  border-left: 3px solid var(--orange, #ff9500);
  background: color-mix(in srgb, var(--orange) 7%, transparent);
  color: color-mix(in srgb, var(--white-pure) max(72%, var(--text-alpha-floor)), transparent);
}
/* 15-lore-view.css:176 */
.lore-history tr.lore-failed td {
  color: color-mix(in srgb, var(--lit-e8b34a) max(85%, var(--text-alpha-floor)), transparent);
}
/* 15-lore-view.css:188 */
.lore-edit-input {
  border: 1px solid var(--green-neon);
  background: color-mix(in srgb, var(--recess) 35%, transparent);
  color: var(--white);
}
/* 15-lore-view.css:209 */
.lore-edit-input:focus {
  border-color: var(--cyan-bright);
}
/* 15-lore-view.css:211 */
.lore-edit-meter {
  color: var(--text-dim);
}
/* 15-lore-view.css:218 */
.lore-edit-meter[data-over="true"] {
  color: var(--orange, #ff9500);
}

/* ===== 16-math.css ===== */
/* 16-math.css:15 */
.math-block {
  background: var(--panel);
  border: 1px solid var(--border);
}
/* 16-math.css:23 */
.math-rendered {
  color: var(--text);
}
/* 16-math.css:33 */
.math-source {
  border-top: 1px solid var(--border);
  background: var(--black);
}
/* 16-math.css:58 */
.math-unknown {
  color: var(--amber, var(--label));
  background: color-mix(in srgb, var(--lit-ffb000) 12%, transparent);
}
/* 16-math.css:78 */
.math-num {
  border-bottom: 1px solid currentColor;
}
/* 16-math.css:102 */
.math-radicand {
  border-top: 1px solid currentColor;
}
/* 16-math.css:247 */
.math-d-paren-l,
.math-d-paren-r {
  border: 1.5px solid currentColor;
}
/* 16-math.css:252 */
.math-d-paren-l {
  border-right: 0;
}
/* 16-math.css:253 */
.math-d-paren-r {
  border-left: 0;
}
/* 16-math.css:255 */
.math-d-brack-l,
.math-d-brack-r {
  border: 1.5px solid currentColor;
}
/* 16-math.css:257 */
.math-d-brack-l {
  border-right: 0;
}
/* 16-math.css:258 */
.math-d-brack-r {
  border-left: 0;
}
/* 16-math.css:260 */
.math-d-bar {
  border-left: 1.5px solid currentColor;
}
/* 16-math.css:261 */
.math-d-dbar {
  border-left: 3px double currentColor;
}

/* ===== 17-markdown.css ===== */
/* 17-markdown.css:17 */
.message-content .md-h1,
.message-content .md-h2,
.message-content .md-h3,
.message-content .md-h4,
.message-content .md-h5,
.message-content .md-h6 {
  text-shadow: 0 0 2px color-mix(in srgb, var(--cyan-bright) 25%, transparent);
}
/* 17-markdown.css:32 */
.message-content .md-h1 {
  color: var(--green-neon);
}
/* 17-markdown.css:33 */
.message-content .md-h2 {
  color: var(--magenta);
}
/* 17-markdown.css:34 */
.message-content .md-h3 {
  color: var(--label);
}
/* 17-markdown.css:35 */
.message-content .md-h4 {
  color: var(--cyan-bright);
}
/* 17-markdown.css:36 */
.message-content .md-h5,
.message-content .md-h6 {
  color: var(--cyan-dim);
}
/* 17-markdown.css:44 */
.message-content .md-h1,
.message-content .md-h2 {
  border-bottom: 1px solid var(--border);
}
/* 17-markdown.css:51 */
.message-content .md-hr {
  border: 0;
  border-top: 1px solid var(--border);
}
/* 17-markdown.css:57 */
.message-content .md-quote {
  border-left: 3px solid var(--magenta);
  background: color-mix(in srgb, var(--magenta) 5%, transparent);
  color: color-mix(in srgb, var(--white-pure) max(80%, var(--text-alpha-floor)), transparent);
}
/* 17-markdown.css:86 */
.message-content .md-ul li::marker,
.message-content .md-ol li::marker {
  color: var(--cyan-dim);
}
/* 17-markdown.css:97 */
.message-content .md-task-box {
  color: var(--cyan-bright);
}
/* 17-markdown.css:102 */
.message-content li.md-task-done {
  color: color-mix(in srgb, var(--white-pure) max(55%, var(--text-alpha-floor)), transparent);
}
/* 17-markdown.css:108 */
.message-content .md-table-wrap {
  border: 1px solid var(--border);
}
/* 17-markdown.css:120 */
.message-content .md-table th,
.message-content .md-table td {
  border-bottom: 1px solid var(--border);
}
/* 17-markdown.css:128 */
.message-content .md-table th {
  background: color-mix(in srgb, var(--cyan-bright) 6%, transparent);
  color: var(--cyan-bright);
  border-bottom: 1px solid var(--cyan-dim);
}
/* 17-markdown.css:139 */
.message-content .md-table tbody tr:nth-child(even) {
  background: color-mix(in srgb, var(--white-pure) 2.5%, transparent);
}
/* 17-markdown.css:140 */
.message-content .md-table tbody tr:hover {
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
}
/* 17-markdown.css:149 */
.message-content .tok-com {
  color: var(--lit-6b7f8a);
}
/* 17-markdown.css:150 */
.message-content .tok-str {
  color: var(--lit-7ee787);
}
/* 17-markdown.css:151 */
.message-content .tok-num {
  color: var(--lit-ffb86c);
}
/* 17-markdown.css:152 */
.message-content .tok-kw {
  color: var(--magenta);
}
/* 17-markdown.css:153 */
.message-content .tok-bi {
  color: var(--lit-79c0ff);
}
/* 17-markdown.css:154 */
.message-content .tok-fn {
  color: var(--lit-ffd866);
}
/* 17-markdown.css:155 */
.message-content .tok-op {
  color: color-mix(in srgb, var(--white-pure) max(55%, var(--text-alpha-floor)), transparent);
}

/* ===== 18-config-sections.css ===== */
/* 18-config-sections.css:7 */
.cfg-search-row {
  background: var(--surface);
}
/* 18-config-sections.css:15 */
.cfg-search {
  color: var(--white);
  background: var(--black);
  border: 1px solid var(--cyan-dim);
}
/* 18-config-sections.css:26 */
.cfg-search:focus {
  border-color: var(--cyan-bright);
  box-shadow: var(--glow-cyan);
}
/* 18-config-sections.css:27 */
.cfg-search-empty {
  color: var(--cyan-mid);
}
/* 18-config-sections.css:33 */
.cfg-section-title {
  border-bottom: 1px solid var(--border);
  color: var(--magenta);
}
/* 18-config-sections.css:48 */
.cfg-section-blurb {
  color: color-mix(in srgb, var(--white-pure) max(45%, var(--text-alpha-floor)), transparent);
}

/* ===== 19-tour.css ===== */
/* 19-tour.css:19 */
.tour-spot {
  border: 2px solid var(--cyan-bright);
  box-shadow: 0 0 0 200vmax color-mix(in srgb, var(--black-pure) 66%, transparent), var(--glow-cyan);
}
/* 19-tour.css:27 */
.tour-spot.tour-spot-none {
  border-width: 0;
}
/* 19-tour.css:33 */
.tour-card {
  background: var(--surface);
  border: 1px solid var(--cyan-dim);
  box-shadow: 0 10px 40px color-mix(in srgb, var(--black-pure) 60%, transparent), var(--glow-cyan);
  color: var(--white);
}
/* 19-tour.css:45 */
.tour-count {
  color: var(--cyan-mid);
}
/* 19-tour.css:52 */
.tour-title {
  color: var(--magenta);
}
/* 19-tour.css:59 */
.tour-note {
  color: color-mix(in srgb, var(--white-pure) max(50%, var(--text-alpha-floor)), transparent);
}

/* ===== 20-files-panel.css ===== */
/* 20-files-panel.css:8 */
.files-toggle {
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
  border: 1px solid var(--cyan-dim);
  color: var(--cyan-bright);
}
/* 20-files-panel.css:22 */
.files-toggle:hover {
  background: var(--cyan-bright);
  color: var(--black);
  box-shadow: var(--glow-cyan);
}
/* 20-files-panel.css:23 */
.files-toggle[aria-expanded="true"] {
  background: color-mix(in srgb, var(--cyan-bright) 18%, transparent);
}
/* 20-files-panel.css:26 */
.files-count {
  color: var(--magenta);
}
/* 20-files-panel.css:36 */
#files-panel {
  border-left: 1px solid var(--border);
  background: var(--surface);
}
/* 20-files-panel.css:59 */
.files-resize:hover, .files-resize:focus-visible {
  background: color-mix(in srgb, var(--cyan-bright) 25%, transparent);
}
/* 20-files-panel.css:64 */
.files-head {
  border-bottom: 1px solid var(--border);
  background: color-mix(in srgb, var(--recess) 40%, transparent);
}
/* 20-files-panel.css:73 */
.files-title {
  color: var(--white);
}
/* 20-files-panel.css:84 */
.files-back, .files-close {
  background: none;
  border: 1px solid var(--cyan-dim);
  color: var(--cyan-bright);
}
/* 20-files-panel.css:96 */
.files-back:hover, .files-close:hover {
  background: var(--cyan-bright);
  color: var(--black);
}
/* 20-files-panel.css:107 */
.files-status {
  color: color-mix(in srgb, var(--white) max(60%, var(--text-alpha-floor)), transparent);
}
/* 20-files-panel.css:113 */
.files-status:not(:empty) {
  border-top: 1px solid var(--border);
}
/* 20-files-panel.css:114 */
.files-status[data-tone="ok"] {
  color: var(--green-neon);
}
/* 20-files-panel.css:115 */
.files-status[data-tone="err"] {
  color: var(--red-neon);
}
/* 20-files-panel.css:118 */
.files-empty {
  color: color-mix(in srgb, var(--white) max(60%, var(--text-alpha-floor)), transparent);
}
/* 20-files-panel.css:121 */
.files-row {
  background: color-mix(in srgb, var(--recess) 25%, transparent);
  border: 1px solid color-mix(in srgb, var(--cyan-bright) 15%, transparent);
  color: var(--white);
}
/* 20-files-panel.css:135 */
.files-row:hover, .files-row:focus-visible {
  border-color: var(--cyan-bright);
  background: color-mix(in srgb, var(--cyan-bright) 6%, transparent);
}
/* 20-files-panel.css:138 */
.files-row-name {
  color: var(--magenta);
}
/* 20-files-panel.css:139 */
.files-row-meta {
  color: color-mix(in srgb, var(--white) max(55%, var(--text-alpha-floor)), transparent);
}
/* 20-files-panel.css:145 */
.files-ver-label {
  color: var(--cyan-mid);
}
/* 20-files-panel.css:146 */
.files-who {
  color: color-mix(in srgb, var(--white) max(55%, var(--text-alpha-floor)), transparent);
}
/* 20-files-panel.css:148 */
.files-tab.active {
  background: color-mix(in srgb, var(--cyan-bright) 18%, transparent);
  border-color: var(--cyan-bright);
  color: var(--white);
}
/* 20-files-panel.css:150 */
.files-note {
  color: color-mix(in srgb, var(--white) max(55%, var(--text-alpha-floor)), transparent);
}
/* 20-files-panel.css:151 */
.files-stopped {
  color: var(--magenta);
}
/* 20-files-panel.css:154 */
.files-code {
  border-left: 2px solid var(--magenta);
}
/* 20-files-panel.css:178 */
.files-frame {
  border: 1px solid var(--border);
  background: var(--white-pure);
}
/* 20-files-panel.css:188 */
.files-table th, .files-table td {
  border: 1px solid color-mix(in srgb, var(--cyan-bright) 18%, transparent);
}
/* 20-files-panel.css:195 */
.files-table th {
  color: var(--cyan-bright);
  background: color-mix(in srgb, var(--cyan-bright) 6%, transparent);
}
/* 20-files-panel.css:200 */
.file-block.file-folded pre {
  -webkit-mask-image: linear-gradient(to bottom, var(--recess) 70%, transparent);
  mask-image: linear-gradient(to bottom, var(--recess) 70%, transparent);
}
@media (max-width: 900px) {
  /* 20-files-panel.css:221 */
  #files-panel {
    border-left: none;
  }
}

/* ===== 21-groups.css ===== */
/* 21-groups.css:23 */
.group-picker-name {
  color: var(--white);
}
/* 21-groups.css:24 */
.group-picker-who {
  color: var(--cyan-dim);
}
/* 21-groups.css:30 */
.group-face {
  background: var(--black);
  border: 1px solid var(--cyan-dim);
  color: var(--cyan-bright);
}
/* 21-groups.css:49 */
.group-avatar {
  color: var(--group);
}
/* 21-groups.css:62 */
.group-avatar-stack {
  background: var(--black);
}
/* 21-groups.css:64 */
.group-avatar-stack .group-face {
  border: none;
}
/* 21-groups.css:75 */
.group-bar {
  background: linear-gradient(90deg in srgb, color-mix(in srgb, var(--cyan-bright) 7%, transparent), color-mix(in srgb, var(--cyan-bright) 2%, transparent));
  border-top: 1px solid var(--group-dim);
  border-bottom: 1px solid color-mix(in srgb, var(--cyan-bright) 12%, transparent);
}
/* 21-groups.css:84 */
.group-bar-name {
  background: none;
  border: none;
  color: var(--group);
}
/* 21-groups.css:100 */
.group-bar-name:hover, .group-bar-name:focus-visible {
  color: var(--white);
}
/* 21-groups.css:104 */
.group-bar-controls .btn:disabled {
  box-shadow: none;
}
/* 21-groups.css:105 */
.group-bar-status {
  color: var(--cyan-mid);
}
/* 21-groups.css:107 */
.group-chip {
  border: 1px solid var(--border);
  background: color-mix(in srgb, var(--recess) 40%, transparent);
}
/* 21-groups.css:116 */
.group-chip-talk, .group-chip-mute {
  background: none;
  border: none;
  color: var(--white);
}
/* 21-groups.css:130 */
.group-chip-mute {
  border-left: 1px solid var(--border);
}
/* 21-groups.css:131 */
.group-chip-talk:hover:not(:disabled), .group-chip-talk:focus-visible {
  background: color-mix(in srgb, var(--cyan-bright) 12%, transparent);
}
/* 21-groups.css:132 */
.group-chip-mute:hover, .group-chip-mute:focus-visible {
  background: color-mix(in srgb, var(--white-pure) 8%, transparent);
}
/* 21-groups.css:136 */
.group-chip-next {
  border-color: var(--group);
  box-shadow: 0 0 6px color-mix(in srgb, var(--cyan-bright) 25%, transparent);
}
/* 21-groups.css:137 */
.group-chip-speaking {
  border-color: var(--magenta);
  box-shadow: var(--glow-magenta);
}
/* 21-groups.css:138 */
.group-chip-speaking .group-chip-label {
  color: var(--white);
}
/* 21-groups.css:139 */
.group-chip-user {
  color: var(--green-neon);
  border-style: dashed;
}
/* 21-groups.css:140 */
.group-chip-user .group-face {
  border-color: var(--green-dim);
  color: var(--green-neon);
}
/* 21-groups.css:143 */
.cast-section-header-group {
  border-bottom-color: var(--group-dim);
}
/* 21-groups.css:144 */
.cast-section-header-group .cast-section-title {
  color: var(--group);
  text-shadow: 0 0 4px color-mix(in srgb, var(--cyan-bright) 30%, transparent);
}
/* 21-groups.css:145 */
.card-grid-group .card-item .card-avatar {
  color: var(--group);
}
/* 21-groups.css:146 */
.card-grid-group .card-move-btn:hover:not(:disabled) {
  background: var(--group);
  color: var(--black);
  box-shadow: 0 0 8px color-mix(in srgb, var(--cyan-bright) 40%, transparent);
}
/* 21-groups.css:147 */
.btn.btn-group {
  background: color-mix(in srgb, var(--cyan-bright) 8%, transparent);
  border-color: var(--group-dim);
  color: var(--group);
  text-shadow: none;
}
/* 21-groups.css:148 */
.btn.btn-group:hover {
  background: color-mix(in srgb, var(--cyan-bright) 16%, transparent);
  color: var(--white);
}
/* 21-groups.css:151 */
.group-editor-header {
  border-color: var(--group-dim);
  background: color-mix(in srgb, var(--cyan-bright) 5%, transparent);
}
/* 21-groups.css:152 */
.group-editor-header .persona-editor-tag {
  color: var(--group);
  text-shadow: 0 0 4px color-mix(in srgb, var(--cyan-bright) 30%, transparent);
}
/* 21-groups.css:155 */
.group-member-row {
  border: 1px solid var(--border);
  background: color-mix(in srgb, var(--recess) 30%, transparent);
}
/* 21-groups.css:167 */
.group-member-num {
  color: var(--cyan-dim);
}
/* 21-groups.css:168 */
.group-member-name {
  color: var(--white);
}
/* 21-groups.css:169 */
.group-member-note {
  color: var(--green-neon);
}
/* 21-groups.css:171 */
.group-member-user {
  border-style: dashed;
  border-color: var(--green-dim);
  background: color-mix(in srgb, var(--green-neon) 4%, transparent);
}
/* 21-groups.css:172 */
.group-member-user .group-face {
  border-color: var(--green-dim);
  color: var(--green-neon);
}
/* 21-groups.css:175 */
#group-editor .group-member-talk, #group-editor .group-member-mute {
  color: var(--cyan-mid);
}
/* 21-groups.css:208 */
.landing-group-card .group-avatar {
  border: 1px solid var(--group-dim);
}
/* 21-groups.css:209 */
.landing-group-card:hover {
  border-color: var(--group);
}
/* 21-groups.css:210 */
.landing-char-badge.landing-group-badge {
  color: var(--group);
  border-color: var(--group-dim);
  background: color-mix(in srgb, var(--cyan-bright) 8%, transparent);
}
/* GENERATED by ui/tools/tokenize_css.py -- do not edit; re-run instead.
   Inline style="..." attributes in chat.html that carry a literal colour.
   An inline style beats any stylesheet, so these are matched by their
   exact attribute text and forced with !important. */

[style="margin-top:12px; padding:12px; border:1px solid rgba(0,243,255,0.18); border-radius:var(--radius); background:rgba(0,243,255,0.02);"] {
  border-color: color-mix(in srgb, var(--cyan-bright) 18%, transparent) !important;
  background: color-mix(in srgb, var(--cyan-bright) 2%, transparent) !important;
}
[style="border-color:var(--cyan-dim);color:var(--cyan-bright);box-shadow:inset 0 0 12px rgba(0,0,0,0.85),0 0 9px rgba(0,243,255,0.22);"] {
  box-shadow: inset 0 0 12px color-mix(in srgb, var(--black-pure) 85%, transparent),0 0 9px color-mix(in srgb, var(--cyan-bright) 22%, transparent) !important;
}
[style="border-color:var(--magenta-dim);color:var(--magenta);box-shadow:inset 0 0 12px rgba(0,0,0,0.85),0 0 9px rgba(217,0,255,0.22);"] {
  box-shadow: inset 0 0 12px color-mix(in srgb, var(--black-pure) 85%, transparent),0 0 9px color-mix(in srgb, var(--magenta) 22%, transparent) !important;
}
[style="margin-top:4px; padding:10px 12px; border:1px dashed rgba(0,243,255,0.15); border-radius:var(--radius); background:rgba(0,243,255,0.02);"] {
  border-color: color-mix(in srgb, var(--cyan-bright) 15%, transparent) !important;
  background: color-mix(in srgb, var(--cyan-bright) 2%, transparent) !important;
}
[style="font-size:12px;color:rgba(255,255,255,0.5);"] {
  color: color-mix(in srgb, var(--white-pure) max(50%, var(--text-alpha-floor)), transparent) !important;
}
[style="margin-top:12px; padding:12px; border:1px solid var(--green-dim); border-radius:var(--radius); background:rgba(0,255,65,0.03);"] {
  background: color-mix(in srgb, var(--green-alt) 3%, transparent) !important;
}
[style="margin-top:12px; padding:12px; border:1px solid rgba(255,149,0,0.22); border-radius:var(--radius); background:rgba(255,149,0,0.03);"] {
  border-color: color-mix(in srgb, var(--orange) 22%, transparent) !important;
  background: color-mix(in srgb, var(--orange) 3%, transparent) !important;
}
[style="margin-top:12px; padding:12px; border:1px solid rgba(255,165,0,0.25); border-radius:var(--radius); background:rgba(255,165,0,0.03);"] {
  border-color: color-mix(in srgb, var(--lit-ffa500) 25%, transparent) !important;
  background: color-mix(in srgb, var(--lit-ffa500) 3%, transparent) !important;
}
[style="display:flex;align-items:center;gap:7px;cursor:pointer;font-size:13px;color:rgba(255,255,255,0.75);"] {
  color: color-mix(in srgb, var(--white-pure) max(75%, var(--text-alpha-floor)), transparent) !important;
}
[style="font-size:12px;color:rgba(255,255,255,0.5);min-width:38px;"] {
  color: color-mix(in srgb, var(--white-pure) max(50%, var(--text-alpha-floor)), transparent) !important;
}
[style="color:#e0f8ff;"] {
  color: var(--white) !important;
}
[style="color:#d900ff;font-weight:700;"] {
  color: var(--magenta) !important;
}
[style="font-size:12px;color:rgba(0,243,255,0.7);margin-bottom:6px;display:block;"] {
  color: color-mix(in srgb, var(--cyan-bright) max(70%, var(--text-alpha-floor)), transparent) !important;
}
[style="font-weight:400;color:rgba(255,255,255,0.3);"] {
  color: color-mix(in srgb, var(--white-pure) max(30%, var(--text-alpha-floor)), transparent) !important;
}
[style="font-size:12px;resize:vertical;border-color:rgba(0,243,255,0.2);"] {
  border-color: color-mix(in srgb, var(--cyan-bright) 20%, transparent) !important;
}
[style="margin-top:12px; padding:12px; border:1px solid rgba(255,255,255,0.08); border-radius:var(--radius); background:rgba(255,255,255,0.02);"] {
  border-color: color-mix(in srgb, var(--white-pure) 8%, transparent) !important;
  background: color-mix(in srgb, var(--white-pure) 2%, transparent) !important;
}
[style="margin-top:14px;padding-top:10px;border-top:1px dashed rgba(255,255,255,0.08);"] {
  border-top-color: color-mix(in srgb, var(--white-pure) 8%, transparent) !important;
}
[style="color:#00b8ff;"] {
  color: var(--cyan-mid) !important;
}
[style="color:#00f3ff;font-weight:700;"] {
  color: var(--cyan-bright) !important;
}
[style="display:none;margin-top:10px;padding:12px;border:1px solid var(--border);border-radius:var(--radius);background:rgba(0,243,255,0.02);"] {
  background: color-mix(in srgb, var(--cyan-bright) 2%, transparent) !important;
}
[style="color:var(--red-neon);border-color:rgba(255,0,60,0.2);background:rgba(255,0,60,0.04);"] {
  border-color: color-mix(in srgb, var(--red-neon) 20%, transparent) !important;
  background: color-mix(in srgb, var(--red-neon) 4%, transparent) !important;
}
[style="font-size:11px;color:rgba(255,255,255,0.3);margin-top:6px;letter-spacing:1.5px;"] {
  color: color-mix(in srgb, var(--white-pure) max(30%, var(--text-alpha-floor)), transparent) !important;
}
[style="font-size:12px;color:rgba(255,255,255,0.5);margin-top:12px;line-height:1.6;max-width:48ch;margin-left:auto;margin-right:auto;"] {
  color: color-mix(in srgb, var(--white-pure) max(50%, var(--text-alpha-floor)), transparent) !important;
}
[style="padding:10px 12px;border:1px solid rgba(0,255,65,0.15);border-radius:var(--radius);background:rgba(0,255,65,0.03);"] {
  border-color: color-mix(in srgb, var(--green-alt) 15%, transparent) !important;
  background: color-mix(in srgb, var(--green-alt) 3%, transparent) !important;
}
[style="color:rgba(255,255,255,0.55);line-height:1.6;"] {
  color: color-mix(in srgb, var(--white-pure) max(55%, var(--text-alpha-floor)), transparent) !important;
}
[style="padding:12px 14px;border:1px solid rgba(0,243,255,0.12);border-radius:var(--radius);background:rgba(0,243,255,0.02);"] {
  border-color: color-mix(in srgb, var(--cyan-bright) 12%, transparent) !important;
  background: color-mix(in srgb, var(--cyan-bright) 2%, transparent) !important;
}
[style="display:flex;flex-direction:column;gap:11px;color:rgba(255,255,255,0.55);font-size:12px;line-height:1.55;"] {
  color: color-mix(in srgb, var(--white-pure) max(55%, var(--text-alpha-floor)), transparent) !important;
}
[style="padding:10px 12px;border:1px solid rgba(255,255,255,0.06);border-radius:var(--radius);background:rgba(255,255,255,0.02);"] {
  border-color: color-mix(in srgb, var(--white-pure) 6%, transparent) !important;
  background: color-mix(in srgb, var(--white-pure) 2%, transparent) !important;
}
[style="color:rgba(255,255,255,0.4);font-size:11px;font-weight:700;letter-spacing:1px;margin-bottom:6px;"] {
  color: color-mix(in srgb, var(--white-pure) max(40%, var(--text-alpha-floor)), transparent) !important;
}
[style="color:rgba(255,255,255,0.4);line-height:1.7;font-size:12px;"] {
  color: color-mix(in srgb, var(--white-pure) max(40%, var(--text-alpha-floor)), transparent) !important;
}
[style="color:rgba(255,255,255,0.4);line-height:1.6;font-size:12px;"] {
  color: color-mix(in srgb, var(--white-pure) max(40%, var(--text-alpha-floor)), transparent) !important;
}
[style="color:rgba(255,255,255,0.4);line-height:1.6;font-size:12px;margin-top:8px;"] {
  color: color-mix(in srgb, var(--white-pure) max(40%, var(--text-alpha-floor)), transparent) !important;
}
`;

  const EFFECTS = [

  {
    id: 'corner-brackets', group: 'Borders & ornaments',
    name: 'Corner brackets on bubbles',
    blurb: 'Two L-shaped brackets drawn with the bubble\'s free ::before/::after slots. No images; it follows the colours.',
    look: 'an L-shaped bracket on the top-left and bottom-right corner of every bubble. Bubbles keep their stripe down the left; the STRIPE control in the bubble\'s EDGE verb turns it off if the two clash.',
    knobs: [
      { key: 'size', label: 'size', min: 6, max: 30, step: 1, value: 14, unit: 'px' },
      { key: 'thick', label: 'thick', min: 1, max: 5, step: 1, value: 2, unit: 'px' },
      { key: 'out', label: 'outside', min: 0, max: 10, step: 1, value: 3, unit: 'px' },
      { key: 'you', label: 'yours', colour: true, value: 'var(--cyan-bright)' },
      { key: 'ai', label: 'the AI\'s', colour: true, value: 'var(--magenta)' },
    ],
    css: `
/* corner brackets: each bubble's ::before is the top-left L, ::after the bottom-right L */
.message { position: relative; }
.message::before, .message::after {
  content: ""; position: absolute; width: @@size@@px; height: @@size@@px; pointer-events: none;
  border: @@thick@@px solid @@you@@; opacity: .9;
}
.message::before { top: -@@out@@px; left: -@@out@@px; border-right: 0; border-bottom: 0; }
.message::after  { bottom: -@@out@@px; right: -@@out@@px; border-left: 0; border-top: 0; }
.message-assistant::before, .message-assistant::after { border-color: @@ai@@; }
`},
  {
    id: 'svg-frame', group: 'Borders & ornaments',
    name: 'Drawn frame on bubbles',
    blurb: 'border-image with a nine-slice SVG embedded as a data URL: the corners stay crisp, the edges repeat. This is how any drawn frame, pixel border or bezel gets in; swap the SVG for your own drawing.',
    look: 'a drawn frame around each AI bubble: a double line with a diamond knot at every corner and small diamonds along the edges. The bubble\'s stripe and round corners go; the frame replaces them.',
    knobs: [
      { key: 'colour', label: 'colour', colour: true, value: '#e8b34a' },
      { key: 'width', label: 'width', min: 8, max: 20, step: 1, value: 14, unit: 'px' },
      { key: 'who', label: 'on', value: 'ai', choice: [['ai', 'AI bubbles', '.message-assistant'], ['you', 'your bubbles', '.message-user'], ['both', 'both', '.message']] },
    ],
    css: `
/* svg-frame: a 64x64 SVG (outer line, inner faint line, corner knots, edge diamonds), sliced 20px from each edge */
@@who@@ {
  border: @@width@@px solid transparent; border-radius: 0;
  border-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><g fill='none' stroke='@@colour.url@@'><rect x='4.5' y='4.5' width='55' height='55' stroke-width='1.6'/><rect x='9' y='9' width='46' height='46' stroke-width='.8' opacity='.55'/></g><g fill='@@colour.url@@'><path d='M4.5 .5l4 4-4 4-4-4z'/><path d='M59.5 .5l4 4-4 4-4-4z'/><path d='M4.5 55.5l4 4-4 4-4-4z'/><path d='M59.5 55.5l4 4-4 4-4-4z'/><g opacity='.7'><path d='M32 2l2.5 2.5L32 7l-2.5-2.5z'/><path d='M32 57l2.5 2.5L32 62l-2.5-2.5z'/><path d='M2 32l2.5-2.5L7 32l-2.5 2.5z'/><path d='M57 32l2.5-2.5L62 32l-2.5 2.5z'/></g></g></svg>") 20 / @@width@@px round;
}
`},
  {
    id: 'bubble-tails', group: 'Borders & ornaments',
    name: 'Speech-bubble tails',
    blurb: 'A small filled triangle in the bubble\'s ::after slot, hanging under the corner on the speaker\'s side, in the bubble\'s own accent colour so it shows against the room. (Corner brackets use the same slot: choose one.)',
    look: 'a small solid triangle hanging under the bottom-right corner of your bubbles and the bottom-left corner of the AI\'s, like a comic speech bubble',
    knobs: [
      { key: 'size', label: 'size', min: 8, max: 28, step: 1, value: 14, unit: 'px' },
      { key: 'in', label: 'from corner', min: 0, max: 40, step: 1, value: 10, unit: 'px' },
      { key: 'you', label: 'yours', colour: true, value: 'var(--cyan-bright)' },
      { key: 'ai', label: 'the AI\'s', colour: true, value: 'var(--magenta)' },
    ],
    css: `
.message { position: relative; }
.message::after {
  content: ""; position: absolute; bottom: -@@size@@px; width: @@size@@px; height: @@size@@px; pointer-events: none;
}
.message-user::after      { right: @@in@@px; background: @@you@@; clip-path: polygon(0 0, 100% 0, 100% 100%); }
.message-assistant::after { left: @@in@@px;  background: @@ai@@;  clip-path: polygon(0 0, 100% 0, 0 100%); }
`},
  {
    id: 'chamfer', group: 'Borders & ornaments',
    name: 'Chamfered (cut-corner) bubbles and panels',
    blurb: 'clip-path cuts the shape; any polygon works, including torn-paper edges. Note clip-path also clips shadows and anything hanging outside.',
    look: 'the top-left and bottom-right corners of every bubble and panel cut off straight (a chamfer); round corners go',
    knobs: [{ key: 'cut', label: 'cut', min: 6, max: 28, step: 1, value: 12, unit: 'px' }],
    css: `
.message { clip-path: polygon(@@cut@@px 0, 100% 0, 100% calc(100% - @@cut@@px), calc(100% - @@cut@@px) 100%, 0 100%, 0 @@cut@@px); border-radius: 0; }
.modal   { clip-path: polygon(@@cut@@px 0, 100% 0, 100% calc(100% - @@cut@@px), calc(100% - @@cut@@px) 100%, 0 100%, 0 @@cut@@px); border-radius: 0; }
`},

  {
    id: 'grain', group: 'Texture & image',
    name: 'Film grain',
    blurb: 'An SVG noise filter (feTurbulence) as a fixed overlay in body::before, blended over everything and flickered with a stepped animation.',
    look: 'fine, slightly moving speckle over the whole page, like old film. Turn STRENGTH up to see it clearly, then back down to taste.',
    knobs: [{ key: 'strength', label: 'strength', min: 0.02, max: 0.3, step: 0.01, value: 0.07, unit: '' }],
    css: `
body::before {
  content: ""; position: fixed; inset: -50%; width: 200%; height: 200%; pointer-events: none; z-index: 9998;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
  opacity: @@strength@@; mix-blend-mode: overlay;
  animation: bench-grain .5s steps(4) infinite;
}
@keyframes bench-grain { 0% { transform: translate(0,0); } 25% { transform: translate(-3%,2%); } 50% { transform: translate(2%,-3%); } 75% { transform: translate(-1%,-1%); } 100% { transform: translate(3%,1%); } }
`},
  {
    id: 'pattern-bg', group: 'Texture & image',
    name: 'Circuit pattern behind the messages',
    blurb: 'A tiled SVG pattern as a background image on the main column, via #chat::before. Any image works the same way, embedded; keep it small because the theme is stored and synced with your chats.',
    look: 'a faint drawing of circuit traces behind the messages, in the chat area only (not the sidebar)',
    knobs: [
      { key: 'strength', label: 'strength', min: 0.05, max: 0.6, step: 0.01, value: 0.18, unit: '' },
      { key: 'scale', label: 'scale', min: 40, max: 200, step: 10, value: 80, unit: 'px' },
      { key: 'colour', label: 'colour', colour: true, value: '#00f3ff' },
    ],
    css: `
#chat { position: relative; }
#chat::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 0; opacity: @@strength@@;
  background-size: @@scale@@px @@scale@@px;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><g fill='none' stroke='@@colour.url@@' stroke-width='1'><path d='M0 20 H30 V50 H60 V80 M80 10 H50 V40 H20 V70'/><circle cx='30' cy='20' r='2.5'/><circle cx='60' cy='50' r='2.5'/><circle cx='50' cy='10' r='2.5'/><circle cx='20' cy='40' r='2.5'/></g></svg>");
}
#chat > * { position: relative; z-index: 1; }
`},
  {
    id: 'vignette', group: 'Texture & image',
    name: 'Vignette',
    blurb: 'A radial gradient from transparent to black, fixed over the page. Cheap, and it makes everything feel lit from the middle.',
    look: 'the corners and edges of the whole window darker than the middle, like a lens',
    knobs: [
      { key: 'strength', label: 'strength', min: 0.2, max: 0.95, step: 0.05, value: 0.55, unit: '' },
      { key: 'reach', label: 'clear middle', min: 20, max: 80, step: 5, value: 55, unit: '%' },
    ],
    css: `
#app::after {
  content: ""; position: fixed; inset: 0; pointer-events: none; z-index: 9997;
  background: radial-gradient(ellipse at center, transparent @@reach@@%, rgba(0,0,0,@@strength@@) 100%);
}
`},

  {
    id: 'lit-room', group: 'Light',
    name: 'One light source',
    blurb: 'Every panel and bubble agrees on where the light is: a highlight along the edges facing it, a soft shadow falling away from it.',
    look: 'a thin bright edge on the side of bubbles, panels and buttons that faces the light, and a soft shadow on the far side. Subtle by design; turn STRENGTH up to find it.',
    knobs: [
      { key: 'from', label: 'light from', value: 'tl', choice: [['tl', 'top-left', '--light-x: -1; --light-y: -1;'], ['tr', 'top-right', '--light-x: 1; --light-y: -1;'], ['bl', 'bottom-left', '--light-x: -1; --light-y: 1;'], ['br', 'bottom-right', '--light-x: 1; --light-y: 1;']] },
      { key: 'strength', label: 'strength', min: 0.03, max: 0.3, step: 0.01, value: 0.07, unit: '' },
    ],
    css: `
:root { @@from@@ }   /* -1..1: where the light sits, relative to the page centre */
.message, .modal, .landing-section, .thread-item, .input-area textarea, .btn {
  background-image: linear-gradient(calc(135deg + var(--light-x) * 20deg), rgba(255,255,255,@@strength@@), transparent 45%);
  box-shadow:
    calc(var(--light-x) * -6px) calc(var(--light-y) * -6px) 18px rgba(0,0,0,.45),
    inset calc(var(--light-x) * 1px) calc(var(--light-y) * 1px) 0 rgba(255,255,255,.08);
}
`},
  {
    id: 'thinking-spotlight', group: 'Light',
    name: 'Spotlight while the model thinks',
    blurb: 'Uses :has(): when a chain-of-thought fold is live, every other bubble dims and the thinking bubble breathes. The page expresses the state; CSS reacts.',
    look: 'while a reply is being thought about, every other bubble dims and greys and the thinking bubble breathes with a soft glow',
    needs: 'a reply being written with thinking on. While it is chosen here, the editor pretends the last reply with a thinking fold is thinking (SAMPLE CHAT has one).',
    show: 'thinking',
    knobs: [{ key: 'dim', label: 'others dim to', min: 0.15, max: 0.8, step: 0.05, value: 0.45, unit: '' }],
    css: `
#messages:has(.cot-block.cot-active) .message { opacity: @@dim@@; filter: saturate(.5); transition: opacity .4s, filter .4s; }
#messages:has(.cot-block.cot-active) .message:has(.cot-active) {
  opacity: 1; filter: none; animation: bench-breathe 2.4s ease-in-out infinite;
}
@keyframes bench-breathe {
  0%, 100% { box-shadow: 0 0 0 rgba(217,0,255,0); }
  50%      { box-shadow: 0 0 28px color-mix(in srgb, var(--magenta) 55%, transparent); }
}
`},
  {
    id: 'glass', group: 'Light',
    name: 'Glass panels',
    blurb: 'backdrop-filter blurs whatever is behind the sidebar and panels, with a translucent fill. Costs GPU; worth checking with a model running.',
    look: 'the sidebar and panels go see-through and blur whatever is behind them',
    needs: 'something behind them to blur: a PICTURE on the Background part shows it best; on a plain dark room there is little to see',
    knobs: [
      { key: 'blur', label: 'blur', min: 2, max: 30, step: 1, value: 16, unit: 'px' },
      { key: 'solid', label: 'solid', min: 20, max: 90, step: 5, value: 55, unit: '%' },
    ],
    css: `
#sidebar { background: color-mix(in srgb, var(--surface) @@solid@@%, transparent); backdrop-filter: blur(@@blur@@px) saturate(1.4); }
.modal    { background: color-mix(in srgb, var(--surface) @@solid@@%, transparent); backdrop-filter: blur(@@blur@@px) saturate(1.3); }
.message  { backdrop-filter: blur(6px); }
`},
  {
    id: 'holo-edge', group: 'Light',
    name: 'Holographic rotating edge',
    blurb: '@property lets an angle animate; a conic gradient uses it as a border. The rainbow edge slowly turns. (border-image ignores border-radius, so corners go square.)',
    look: 'a thin rainbow edge around AI bubbles and panels, slowly turning; corners go square',
    knobs: [
      { key: 'thick', label: 'thick', min: 1, max: 5, step: 1, value: 2, unit: 'px' },
      { key: 'lap', label: 'one turn', min: 2, max: 20, step: 1, value: 6, unit: 's' },
      { key: 'who', label: 'on', value: 'ai', choice: [['ai', 'AI bubbles + panels', '.message-assistant, .modal'], ['both', 'all bubbles + panels', '.message, .modal'], ['panels', 'panels only', '.modal']] },
    ],
    css: `
@property --bench-angle { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
@@who@@ {
  border: @@thick@@px solid transparent;
  border-image: conic-gradient(from var(--bench-angle), var(--magenta), var(--cyan-bright), #fff2, var(--magenta)) 1;
  animation: bench-spin @@lap@@s linear infinite;
}
@keyframes bench-spin { to { --bench-angle: 360deg; } }
`},

  {
    id: 'arrive', group: 'Motion',
    name: 'New bubble slides in',
    blurb: 'An entrance animation on the LAST bubble only. The app rebuilds the whole list on every change, so animating every bubble would replay them all each time.',
    look: 'the newest bubble rising into place and fading in, once, when it appears',
    needs: 'a new message arriving. SHOW AGAIN replays it on the last bubble.',
    show: 'replay',
    knobs: [
      { key: 'rise', label: 'rise', min: 4, max: 60, step: 2, value: 14, unit: 'px' },
      { key: 'time', label: 'takes', min: 0.1, max: 1.2, step: 0.05, value: 0.28, unit: 's' },
    ],
    css: `
#messages > .message:last-child { animation: bench-arrive @@time@@s cubic-bezier(.2,.8,.2,1) both; }
@keyframes bench-arrive { from { opacity: 0; transform: translateY(@@rise@@px) scale(.98); } to { opacity: 1; transform: none; } }
`},
  {
    id: 'scroll-reveal', group: 'Motion',
    name: 'Bubbles reveal as you scroll',
    blurb: 'Scroll-driven animation, no script: each bubble\'s animation is driven by its own position in the scrolling message list (animation-timeline: view()).',
    look: 'bubbles near the bottom edge of the chat are faint and slightly lower, and rise and fill in as you scroll them up into view',
    needs: 'scrolling through a chat longer than the window. SHOW AGAIN scrolls the chat to the top and back down.',
    show: 'scroll',
    knobs: [
      { key: 'rise', label: 'rise', min: 4, max: 60, step: 2, value: 18, unit: 'px' },
      { key: 'faint', label: 'start faint', min: 0, max: 0.6, step: 0.05, value: 0.15, unit: '' },
    ],
    css: `
#messages > .message {
  animation: bench-reveal linear both;
  animation-timeline: view();
  animation-range: entry 0% entry 55%;
}
@keyframes bench-reveal { from { opacity: @@faint@@; transform: translateY(@@rise@@px) scale(.97); } to { opacity: 1; transform: none; } }
`},
  {
    id: 'scanline-sweep', group: 'Motion',
    name: 'Scanline sweep',
    blurb: 'A soft bright band drifting down the page every few seconds, in #app::before. Ambient motion that never gets in the way.',
    look: 'a soft horizontal band of light drifting from the top of the window to the bottom, over and over',
    knobs: [
      { key: 'lap', label: 'one sweep', min: 2, max: 20, step: 1, value: 7, unit: 's' },
      { key: 'height', label: 'band', min: 30, max: 300, step: 10, value: 120, unit: 'px' },
      { key: 'strength', label: 'strength', min: 3, max: 30, step: 1, value: 9, unit: '%' },
      { key: 'colour', label: 'colour', colour: true, value: 'var(--cyan-bright)' },
    ],
    css: `
#app::before {
  content: ""; position: fixed; left: 0; right: 0; height: @@height@@px; pointer-events: none; z-index: 9996;
  background: linear-gradient(to bottom, transparent, color-mix(in srgb, @@colour@@ @@strength@@%, transparent), transparent);
  animation: bench-sweep @@lap@@s linear infinite;
}
@keyframes bench-sweep { from { top: -@@height@@px; } to { top: 100%; } }
`},
  {
    id: 'keycaps', group: 'Motion',
    name: 'Buttons with depth that press in',
    blurb: 'A hard shadow under every button gives it thickness; :active moves it down and shortens the shadow. Tactile, no animation needed.',
    look: 'every button standing up off the page on a thick base; pressed, it sinks down',
    needs: 'pressing a button to see the second half',
    knobs: [{ key: 'depth', label: 'depth', min: 1, max: 6, step: 1, value: 3, unit: 'px' }],
    css: `
.btn { box-shadow: 0 @@depth@@px 0 color-mix(in srgb, var(--cyan-dim) 70%, black), 0 4px 10px rgba(0,0,0,.4); transform: translateY(0); transition: transform .06s, box-shadow .06s; }
.btn:active { transform: translateY(@@depth@@px); box-shadow: 0 0 0 color-mix(in srgb, var(--cyan-dim) 70%, black), 0 1px 4px rgba(0,0,0,.4); }
`},

  {
    id: 'crt-curve', group: 'Screen effects',
    name: 'CRT curvature',
    blurb: 'A perspective transform on the whole app plus a rounded dark frame. Pairs with the stock scanlines and the grain.',
    look: 'the whole app bowed like a tube screen (the top edge further away than the bottom), inside a dark rounded frame with shaded corners',
    knobs: [
      { key: 'curve', label: 'curve', min: 0.3, max: 3, step: 0.1, value: 1.2, unit: '°' },
      { key: 'round', label: 'frame', min: 0, max: 40, step: 2, value: 18, unit: 'px' },
    ],
    css: `
#app { transform: perspective(1400px) rotateX(@@curve@@deg) scale(1.015); transform-origin: 50% 60%; border-radius: @@round@@px; }
body { background: #000; }
#app::after { content: ""; position: fixed; inset: 0; pointer-events: none; z-index: 9997; border-radius: @@round@@px; box-shadow: inset 0 0 80px rgba(0,0,0,.8), inset 0 0 6px rgba(0,0,0,.9); }
`},
  {
    id: 'aberration', group: 'Screen effects',
    name: 'Chromatic aberration on headings',
    blurb: 'Two offset text-shadows, one red and one cyan, like a misaligned tube. Headings and name labels only; it tires the eye on body text.',
    look: 'the app title, the names over bubbles and panel headings with a red fringe on one side and a blue fringe on the other',
    knobs: [{ key: 'offset', label: 'offset', min: 0.5, max: 5, step: 0.5, value: 1.5, unit: 'px' }],
    css: `
/* ".message .message-role" rather than ".message-role": stock sets the label's
   glow with a two-class selector, and a one-class rule would lose to it. */
.sidebar-header h1, .welcome h2, .message .message-role, .modal h2, .landing-page h1 {
  text-shadow: @@offset@@px 0 0 rgba(255,0,60,.55), -@@offset@@px 0 0 rgba(0,243,255,.55);
}
`},
  {
    id: 'bloom', group: 'Screen effects',
    name: 'Bloom on bright text',
    blurb: 'Stacked, widening blurred shadows in the text colour. The phosphor look. Expensive on long threads; use on labels, not paragraphs.',
    look: 'the names over bubbles, the app title, buttons and thread names glowing in their own colour',
    knobs: [{ key: 'reach', label: 'reach', min: 6, max: 40, step: 2, value: 22, unit: 'px' }],
    css: `
.message-role, .sidebar-header h1, .btn, .thread-item { text-shadow: 0 0 2px currentColor, 0 0 8px currentColor, 0 0 @@reach@@px color-mix(in srgb, currentColor 50%, transparent); }
`},

  {
    id: 'worn', group: 'Adaptive',
    name: 'Old messages wear',
    blurb: ':nth-child picks the first bubbles of a thread; they get sepia, lower contrast and a faint fold line. A theme that shows age.',
    look: 'the first few bubbles at the top of a chat faded and yellowed, with a faint fold line across the middle',
    needs: 'the top of a chat: scroll up to the first messages',
    show: 'top',
    knobs: [
      { key: 'count', label: 'how many', min: 1, max: 8, step: 1, value: 4, unit: '' },
      { key: 'sepia', label: 'yellowed', min: 0.1, max: 0.9, step: 0.05, value: 0.35, unit: '' },
    ],
    css: `
#messages > .message:nth-child(-n+@@count@@) { filter: sepia(@@sepia@@) contrast(.9) brightness(.9); }
#messages > .message:nth-child(-n+@@count@@)::before { content: ""; position: absolute; left: 12%; right: 12%; top: 48%; height: 1px; background: rgba(255,255,255,.08); }
#messages > .message { position: relative; }
`},
  {
    id: 'day-cycle', group: 'Adaptive',
    name: 'Day cycle (hue drifts over time)',
    blurb: 'A very long animation on the app\'s hue. One lap can be a minute (to watch it) or a whole day.',
    look: 'every colour in the app slowly sliding round the colour wheel and dimming, then coming back. On the 1 MINUTE setting you can watch it move.',
    knobs: [
      { key: 'lap', label: 'one lap', value: '60s', choice: [['60s', '1 minute (to watch)', '60s'], ['3600s', '1 hour', '3600s'], ['86400s', 'a day', '86400s']] },
      { key: 'swing', label: 'how far', min: 10, max: 180, step: 10, value: 40, unit: '°' },
    ],
    css: `
#app { animation: bench-day @@lap@@ linear infinite; }
@keyframes bench-day { 0% { filter: hue-rotate(0deg) brightness(1); } 50% { filter: hue-rotate(-@@swing@@deg) brightness(.85); } 100% { filter: hue-rotate(0deg) brightness(1); } }
`},
  {
    id: 'bubble-shape-by-width', group: 'Adaptive',
    name: 'Bubbles reshape by their own width',
    blurb: 'A container query: wide bubbles get a big radius and generous padding, narrow ones stay tight. Responds to the bubble, not the window.',
    look: 'wide bubbles with big round corners and more room inside; short one-line bubbles with tight corners and less room',
    needs: 'bubbles of different widths in one chat',
    knobs: [{ key: 'round', label: 'wide ones round', min: 8, max: 40, step: 2, value: 18, unit: 'px' }],
    css: `
#messages { container-type: inline-size; }
@container (min-width: 700px) { .message { border-radius: @@round@@px; padding: 22px 26px; } }
@container (max-width: 480px) { .message { border-radius: 6px; padding: 10px 12px; } }
`},
  {
    id: 'paper', group: 'Adaptive',
    name: 'Paper & ink (a light look, in one block)',
    blurb: 'Proof a light theme works through the tokens alone: flips the palette, kills the scanlines, adds a paper texture and ink-bleed text. A starting point, not a finished look; the FOUNDATION colours do the same job with your own colours.',
    look: 'the whole app as cream paper with dark blue ink',
    css: `
:root {
  --black: #f2ead8; --surface: #ebe2cc; --elevated: #e2d8bf; --border: #c9bc9c;
  --cyan-bright: #1f3a5f; --cyan-mid: #2c4f7c; --cyan-dim: #8aa0bd; --white: #241f17;
  --magenta: #7a2e2e; --magenta-dim: #c48a8a; --green-neon: #2f6b3a; --green-dim: #9bbf9f; --red-neon: #a3282d;
  --white-pure: #241f17; --black-pure: #f2ead8;
  --glow-cyan: 0 1px 2px rgba(0,0,0,.15); --glow-magenta: 0 1px 2px rgba(0,0,0,.15); --glow-text-c: none; --glow-text-m: none;
}
body::after { display: none; }                      /* no scanlines on paper */
html, body { color: #241f17; }
#messages {
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.04' numOctaves='3'/><feColorMatrix values='0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .05  0 0 0 .12 0'/></filter><rect width='100%' height='100%' filter='url(%23p)'/></svg>");
}
.message { box-shadow: 0 1px 2px rgba(0,0,0,.18); }
.message-content { text-shadow: 0 0 .6px rgba(0,0,0,.35); }
`},
];

  function fxCss(e, vals) {
    let css = e.css;
    const one = (m, k, url) => {
      const knob = (e.knobs || []).find((x) => x.key === k); if (!knob) return m;
      let v = vals && vals[k] !== undefined && vals[k] !== null && vals[k] !== '' ? vals[k] : knob.value;
      if (knob.choice) { const o = knob.choice.find((c) => c[0] === v) || knob.choice.find((c) => c[0] === knob.value); v = o[2] !== undefined ? o[2] : o[0]; }
      return url ? String(v).replace(/#/g, '%23') : String(v);
    };
    for (let i = 0; i < 3 && /@@/.test(css); i++) css = css.replace(/@@([a-z]+)(\.url)?@@/g, one);
    return css;
  }

  let fxId = null;
  let fxHide = null;
  let fxBlink = 0;
  let fxPretend = null;
  const fxOf = (id) => EFFECTS.find((x) => x.id === id);

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const s = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
  }
  const rgbToHex = (rgb) => '#' + rgb.map((v) => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
  const toLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const fromLin = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  function rgbToOklab([r, g, b]) {
    r = toLin(r); g = toLin(g); b = toLin(b);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
  }
  function oklabToRgb([L, a, b]) {
    const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
    const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
    const s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
    return [fromLin(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
            fromLin(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
            fromLin(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)];
  }
  function toLch(hex) {
    const [L, a, b] = rgbToOklab(hexToRgb(hex));
    return { L, C: Math.hypot(a, b), h: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360 };
  }

  function fromLch({ L, C, h }) {
    L = clamp(L, 0, 1);
    for (let c = Math.max(0, C); c >= 0; c -= 0.005) {
      const rgb = oklabToRgb([L, c * Math.cos(h * Math.PI / 180), c * Math.sin(h * Math.PI / 180)]);
      if (rgb.every((v) => v >= -0.0005 && v <= 1.0005)) return rgbToHex(rgb);
    }
    return rgbToHex(oklabToRgb([L, 0, 0]));
  }
  const lighten = (hex, dL) => { const c = toLch(hex); return fromLch({ L: c.L + dL, C: c.C, h: c.h }); };

  function mix(hexA, hexB, t) {
    const a = rgbToOklab(hexToRgb(hexA)), b = rgbToOklab(hexToRgb(hexB));
    return rgbToHex(oklabToRgb(a.map((v, i) => v + (b[i] - v) * t)));
  }

  function luminance(hex) { const [r, g, b] = hexToRgb(hex).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
  function contrast(a, b) { const x = luminance(a) + 0.05, y = luminance(b) + 0.05; return x > y ? x / y : y / x; }

  function readable(hex, room, want) {
    const dir = toLch(room).L > 0.5 ? -1 : 1;
    let c = hex;
    for (let i = 0; i < 40 && contrast(c, room) < want; i++) c = lighten(c, dir * 0.02);
    return c;
  }

  function status(h, C, room) {
    const light = toLch(room).L > 0.5;
    return readable(fromLch({ L: light ? 0.52 : 0.78, C, h }), room, READABLE);
  }

  const DEFAULT = Object.assign({ name: '', by: '', editing: false, outlines: true, tokens: {}, parts: {}, layout: {}, type: {}, effects: [], fx: {}, custom: {}, labels: {}, page: {} }, STARTERS[0][1]);
  const fresh = () => JSON.parse(JSON.stringify(DEFAULT));
  let pick = fresh();
  try { Object.assign(pick, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  function tidy(p) {
    for (const k of ['tokens', 'parts', 'layout', 'type', 'custom', 'labels', 'page']) if (!p[k] || typeof p[k] !== 'object') p[k] = {};
    if (!Array.isArray(p.effects)) p.effects = [];
    if (!p.fx || typeof p.fx !== 'object') p.fx = {};
    for (const id in p.parts) {
      const s = p.parts[id]; if (!s || (s.edge !== 'bar' && s.edge !== 'bar-top')) continue;
      s.stripe = s.edge === 'bar' ? 'left' : 'top'; if (s.edgeColour) s.stripeColour = s.edgeColour; if (s.edgeWidth) s.stripeWidth = Math.max(3, s.edgeWidth);
      s.edge = 'none';
    }
    if (!FONTS[p.font]) p.font = 'mono';
    if (p.outlines === undefined) p.outlines = true;
    return p;
  }
  tidy(pick);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(pick)); } catch (e) { msg('could not save in this browser (too big? pictures count)'); } };

  const undo = [];
  function remember() { undo.push(JSON.stringify(pick)); if (undo.length > UNDO_STEPS) undo.shift(); }
  function change(fn) { remember(); fn(); pick.editing = true; save(); apply(); pulseMarks(); }

  function derive(p) {
    const room = p.room, text = p.text, you = p.you, ai = p.ai;
    const light = toLch(room).L > 0.5;
    const dir = light ? -1 : 1;
    const t = {};
    t['black'] = room;
    t['surface'] = lighten(room, dir * 0.03);
    t['elevated'] = lighten(room, dir * 0.06);
    t['border'] = lighten(room, dir * 0.14);
    t['black-pure'] = lighten(room, -dir * 0.02);
    t['recess'] = 'var(--black-pure)';
    t['lit-0a0a0e'] = t['black-pure']; t['lit-0a0a0f'] = t['black-pure'];
    t['white'] = text;
    t['white-pure'] = lighten(text, dir * 0.08);
    t['glint'] = 'var(--white-pure)';
    t['lit-6b7f8a'] = readable(mix(text, room, 0.45), room, READABLE);
    t['text-alpha-floor'] = '55%';
    t['cyan-bright'] = you;
    t['cyan-mid'] = readable(lighten(you, -dir * 0.08), room, READABLE);
    t['cyan-dim'] = mix(you, room, 0.55);
    t['cyan-alt'] = you; t['label'] = 'var(--cyan-bright)'; t['lit-79c0ff'] = you;
    t['user-border'] = 'var(--cyan-bright)';
    t['user-bg'] = 'color-mix(in srgb, var(--cyan-dim) 15%, transparent)';
    t['magenta'] = ai;
    t['magenta-dim'] = mix(ai, room, 0.55);
    t['ai-border'] = 'var(--magenta)';
    t['ai-bg'] = 'color-mix(in srgb, var(--magenta-dim) 15%, transparent)';
    t['red-neon'] = status(25, 0.21, room);
    t['red-soft'] = lighten(t['red-neon'], dir * 0.08);
    t['red'] = 'var(--red-soft)';
    t['lit-ff5050'] = t['red-neon']; t['lit-ff7878'] = t['red-soft'];
    t['green-neon'] = status(150, 0.2, room);
    t['green-alt'] = status(145, 0.18, room);
    t['green-dim'] = mix(t['green-neon'], room, 0.55);
    t['lit-7ee787'] = t['green-alt'];
    t['orange'] = status(60, 0.17, room);
    t['lit-ffb86c'] = t['orange']; t['lit-ffb347'] = t['orange'];
    t['amber'] = status(85, 0.17, room);
    t['lit-ffa500'] = t['amber']; t['lit-ffb000'] = t['amber']; t['lit-e8b34a'] = t['amber']; t['lit-ffd866'] = t['amber'];
    t['lit-ffc864'] = lighten(t['amber'], dir * 0.06);
    if (p.glow) {
      t['glow-cyan'] = '0 0 10px color-mix(in srgb, var(--cyan-bright) 40%, transparent), 0 0 20px color-mix(in srgb, var(--cyan-bright) 20%, transparent)';
      t['glow-magenta'] = '0 0 10px color-mix(in srgb, var(--magenta) 40%, transparent), 0 0 20px color-mix(in srgb, var(--magenta) 20%, transparent)';
      t['glow-red'] = '0 0 10px color-mix(in srgb, var(--red-neon) 50%, transparent)';
      t['glow-text-c'] = '0 0 8px color-mix(in srgb, var(--cyan-bright) 60%, transparent)';
      t['glow-text-m'] = '0 0 8px color-mix(in srgb, var(--magenta) 60%, transparent)';
    } else {
      const shadow = light ? '0 1px 3px rgba(0, 0, 0, .18)' : '0 2px 6px rgba(0, 0, 0, .45)';
      t['glow-cyan'] = shadow; t['glow-magenta'] = shadow; t['glow-red'] = shadow;
      t['glow-text-c'] = 'none'; t['glow-text-m'] = 'none';
    }
    t['radius'] = p.radius + 'px';
    const family = FONTS[p.font] || FONTS.mono;
    t['font'] = p.type.google ? localStack(p.type.google, family) : family;   // GobboNet 1.8.5: nothing fetched
    if (p.layout.sidebarW) t['sidebar-w'] = p.layout.sidebarW + 'px';
    if (p.layout.avatar) t['avatar-scale'] = String(p.layout.avatar);

    for (const n in p.tokens) if (p.tokens[n]) t[n] = p.tokens[n];
    return t;
  }

  const TOKEN_GROUPS = [
    ['the room', ['black', 'surface', 'elevated', 'border', 'black-pure']],
    ['text', ['white', 'white-pure', 'lit-6b7f8a']],
    ['you', ['cyan-bright', 'cyan-mid', 'cyan-dim', 'cyan-alt', 'lit-79c0ff']],
    ['the AI', ['magenta', 'magenta-dim']],
    ['warnings', ['red-neon', 'red-soft', 'lit-ff5050', 'lit-ff7878']],
    ['good news', ['green-neon', 'green-alt', 'green-dim', 'lit-7ee787']],
    ['amber', ['orange', 'amber', 'lit-ffa500', 'lit-ffb000', 'lit-e8b34a', 'lit-ffd866', 'lit-ffc864', 'lit-ffb86c', 'lit-ffb347']],
  ];
  const TOKEN_WHAT = {
    black: 'the background', surface: 'panels', elevated: 'raised panels', border: 'lines between things', 'black-pure': 'code blocks and recesses',
    white: 'text', 'white-pure': 'bright text', 'lit-6b7f8a': 'muted text',
    'cyan-bright': 'you: buttons, links, your edge', 'cyan-mid': 'you: plain text', 'cyan-dim': 'you: faint tints', 'cyan-alt': 'you: more of the same', 'lit-79c0ff': 'links in markdown',
    magenta: 'the AI: its edge and name', 'magenta-dim': 'the AI: faint tints',
    'red-neon': 'errors', 'red-soft': 'softer errors', 'lit-ff5050': 'red in panels', 'lit-ff7878': 'softer red in panels',
    'green-neon': 'success', 'green-alt': 'another success green', 'green-dim': 'faint green', 'lit-7ee787': 'green in markdown',
    orange: 'warnings', amber: 'amber labels', 'lit-ffa500': 'amber in panels', 'lit-ffb000': 'amber in maths', 'lit-e8b34a': 'amber in lore', 'lit-ffd866': 'amber in markdown', 'lit-ffc864': 'pale amber', 'lit-ffb86c': 'orange in markdown', 'lit-ffb347': 'orange in panels',
  };

  const partById = (id) => PARTS.find((p) => p[0] === id) || (pick.custom[id] ? [id, pick.custom[id].name, pick.custom[id].sel, pick.custom[id].what || '', ''] : null);
  const allParts = () => PARTS.concat(Object.keys(pick.custom).map((id) => partById(id)));

  const strong = (sel) => sel.split(',').map((s) => { s = s.trim(); return /^body\b/.test(s) ? 'html ' + s : 'body ' + s; }).join(', ');
  const has = (v) => v !== undefined && v !== null && v !== '';

  const MOTIONS = {
    pulse:   { what: 'grows and shrinks a little', css: '0%, 100% { scale: 1; } 50% { scale: 1.03; }' },
    breathe: { what: 'fades a little and back', css: '0%, 100% { opacity: 1; } 50% { opacity: .65; }' },
    float:   { what: 'bobs up and down', css: '0%, 100% { translate: 0 0; } 50% { translate: 0 -6px; }' },
    wobble:  { what: 'rocks side to side (takes over the tilt)', css: '0%, 100% { rotate: -1.5deg; } 50% { rotate: 1.5deg; }' },
    shimmer: { what: 'brightens and back', css: '0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.35); }' },
    blink:   { what: 'blinks on and off', css: '0%, 49% { opacity: 1; } 50%, 100% { opacity: .2; }' },
  };

  const STATES = [['', 'normal', ''], ['hover', 'hovered', ':hover'], ['active', 'pressed / active', ':active, .active']];

  function stateSel(sel, st, live) {
    const suf = (STATES.find((x) => x[0] === st) || STATES[0])[2].split(',').map((x) => x.trim()).filter(Boolean);
    if (live && st) suf.push('.te-' + st);
    if (!suf.length) return sel;
    return sel.split(',').map((x) => suf.map((u) => x.trim() + u).join(', ')).join(', ');
  }

  function partDecls(s, id, st) {
    const d = [];
    if (s.fill && s.fill2) d.push(`background: linear-gradient(${s.fillDir || '135deg'}, ${s.fill}, ${s.fill2})`);
    else if (s.fill) d.push(`background: ${s.fill}`);
    if (s.picture) {
      const dim = clamp(+s.picDim || 0, 0, 95);
      const base = s.fill || 'var(--black)';
      const layer = dim > 0 ? `linear-gradient(color-mix(in srgb, ${base} ${dim}%, transparent), color-mix(in srgb, ${base} ${dim}%, transparent)), ` : '';
      d.push(`background-image: ${layer}url("${s.picture}") /*te-pic:${id}${st ? ':' + st : ''}*/`);
      const fit = s.picFit || 'cover';
      d.push(fit === 'tile' ? 'background-size: auto' : fit === 'fit' ? 'background-size: contain' : 'background-size: cover');
      d.push(fit === 'tile' ? 'background-repeat: repeat' : 'background-repeat: no-repeat');
      d.push(`background-position: ${s.picPos || 'center'}`);
      if (id === 'room') d.push('background-attachment: fixed');
    }
    if (has(s.opacity)) d.push(`opacity: ${clamp(+s.opacity, 0, 100) / 100}`);
    if (s.edge) {
      const c = s.edgeColour || 'var(--border)'; const w = clamp(+s.edgeWidth || 1, 0, 12);
      if (s.edge === 'line') d.push(`border: ${w}px solid ${c}`);
      if (s.edge === 'dashed') d.push(`border: ${w}px dashed ${c}`);
      if (s.edge === 'double') d.push(`border: ${Math.max(w, 3)}px double ${c}`);
      if (s.edge === 'cut') { const k = 10 + w * 2; d.push(`clip-path: polygon(${k}px 0, calc(100% - ${k}px) 0, 100% ${k}px, 100% calc(100% - ${k}px), calc(100% - ${k}px) 100%, ${k}px 100%, 0 calc(100% - ${k}px), 0 ${k}px)`, `border: ${w}px solid ${c}`); }
      if (s.edge === 'pill') d.push(`border: ${w}px solid ${c}`, 'border-radius: 999px');
      if (s.edge === 'none') d.push('border: 0');
    } else if (s.edgeColour) d.push(`border-color: ${s.edgeColour}`);

    if (s.stripe) {
      const c = s.stripeColour || 'var(--cyan-bright)'; const w = clamp(+s.stripeWidth || 4, 1, 16);
      if (s.stripe === 'none') { if (!s.edge) d.push('border-left: 0'); }
      else { if (s.stripe !== 'left' && !s.edge) d.push('border-left: 0'); d.push(`border-${s.stripe}: ${w}px solid ${c}`); }
    } else if (s.stripeColour) d.push(`border-left-color: ${s.stripeColour}`);
    if (has(s.radius) && s.edge !== 'pill') d.push(`border-radius: ${clamp(+s.radius, 0, 48)}px`);
    if (s.glow === 'glow') { const c = s.glowColour || 'var(--cyan-bright)'; const k = clamp(+s.glowSize || 12, 2, 60); d.push(`box-shadow: 0 0 ${k}px color-mix(in srgb, ${c} 45%, transparent), 0 0 ${k * 2}px color-mix(in srgb, ${c} 20%, transparent)`); }
    if (s.glow === 'shadow') { const k = clamp(+s.glowSize || 12, 2, 60); d.push(`box-shadow: 0 ${Math.round(k / 4)}px ${k}px rgba(0, 0, 0, .35)`); }
    if (s.glow === 'none') d.push('box-shadow: none');
    if (has(s.pad)) d.push(`padding: ${clamp(+s.pad, 0, 60)}px`);
    if (has(s.margin)) d.push(`margin: ${clamp(+s.margin, 0, 80)}px`);
    if (s.text) d.push(`color: ${s.text} !important`);
    if (s.textSize) d.push(`font-size: ${clamp(+s.textSize, 8, 48)}px !important`);
    if (has(s.textSpacing)) d.push(`letter-spacing: ${clamp(+s.textSpacing, -2, 12)}px`);
    if (s.capsSet) d.push(s.caps ? 'text-transform: uppercase' : 'text-transform: none');
    const fam = partFont(s); if (fam) d.push(`font-family: ${fam}`);
    if (s.weight) d.push(`font-weight: ${s.weight}`);
    if (has(s.lineHeight)) d.push(`line-height: ${clamp(+s.lineHeight, 0.9, 2.6)}`);
    if (s.align) d.push(`text-align: ${s.align}`);
    if (s.textShadow) {
      const c = s.textShadowColour || 'currentColor';
      d.push(s.textShadow === 'soft' ? 'text-shadow: 0 1px 3px rgba(0, 0, 0, .6)' : s.textShadow === 'glow' ? `text-shadow: 0 0 6px ${c}, 0 0 14px ${c}` : s.textShadow === 'outline' ? `text-shadow: -1px 0 ${c}, 1px 0 ${c}, 0 -1px ${c}, 0 1px ${c}` : 'text-shadow: none');
    }
    if (s.hide) d.push('display: none !important');

    if (has(s.rotate) && +s.rotate) d.push(`rotate: ${clamp(+s.rotate, -30, 30)}deg`);
    if (has(s.scale) && +s.scale !== 1) d.push(`scale: ${clamp(+s.scale, 0.5, 1.6)}`);
    if (has(s.skew) && +s.skew) d.push(`transform: skewX(${clamp(+s.skew, -30, 30)}deg)`);
    if (s.motion && MOTIONS[s.motion]) d.push(`animation: te-${s.motion} ${clamp(+s.motionSpeed || 2, 0.3, 12)}s ease-in-out infinite`);
    if (s.motion === 'none') d.push('animation: none');
    return d;
  }

  function partFont(s) {
    if (!s.font) return '';
    if (s.font === 'google') return s.googleFont ? localStack(s.googleFont, FONTS.sans) : '';   // GobboNet 1.8.5: nothing fetched
    return FONTS[s.font] || '';
  }
  function partRules(p, live) {
    const out = []; const used = new Set();

    const ids = Object.keys(p.parts).sort((a, b) => (p.custom[a] ? 1 : 0) - (p.custom[b] ? 1 : 0));
    for (const id of ids) {
      const s0 = p.parts[id]; const part = partById(id); if (!part || !s0) continue;
      const sel = part[2];
      for (const [st] of STATES) {
        const s = st ? s0[st] : s0; if (!s || typeof s !== 'object') continue;
        const ssel = stateSel(sel, st, live);
        const d = partDecls(s, id, st);
        if (s.motion && MOTIONS[s.motion]) used.add(s.motion);
        if (d.length) out.push(`${strong(ssel)} {\n  ${d.join(';\n  ')};\n}`);

        const inside = (extra) => strong(ssel.split(',').map((x) => x.trim() + ' ' + extra).join(', '));

        const notControls = ':where(:not(button):not(.btn):not(a):not(input):not(textarea):not(select):not(button *):not(.btn *):not(a *))';
        if (s.text) out.push(`${inside(':where(*)' + notControls)} {\n  color: ${s.text} !important;\n}`);
        if (s.textSize) out.push(`${inside(':where(p, li, span, div)' + notControls)} {\n  font-size: inherit !important;\n}`);
        if (s.capsSet && s.caps) out.push(`${inside(':where(*)' + notControls)} {\n  text-transform: uppercase;\n}`);
        if (partFont(s)) out.push(`${inside(':where(*):not(pre):not(code):not(pre *)')} {\n  font-family: inherit;\n}`);
      }
    }
    for (const m of used) out.push(`@keyframes te-${m} { ${MOTIONS[m].css} }`);
    return out.join('\n');
  }

  function globalRules(p) {
    const out = [];
    if (!p.crt) out.push('/* no CRT: no scanlines, no flickering titles */\nbody::after { display: none; }\n.sidebar-header h1, .welcome h2, .landing-title { animation: none; }');
    const L = p.layout;
    if (L.side === 'right') out.push('/* sidebar on the right */\nbody #app { flex-direction: row-reverse; }\nbody #sidebar { border-left: 1px solid var(--border); border-right: 0; }');
    if (L.bubbleW) out.push(`/* bubble width */\nbody .message { max-width: ${clamp(+L.bubbleW, 40, 100)}%; }`);
    if (L.youSide === 'left') out.push('/* your messages on the left too */\nbody .message-user { align-self: flex-start; }');
    if (L.column) { const w = clamp(+L.column, 400, 1600); out.push(`/* a reading column */\nbody #messages { padding-left: max(24px, calc((100% - ${w}px) / 2)); padding-right: max(24px, calc((100% - ${w}px) / 2)); }`); }
    if (has(L.gap)) out.push(`/* space between bubbles */\nbody #messages { gap: ${clamp(+L.gap, 0, 80)}px; }`);
    if (L.style === 'same') out.push('/* every bubble on the left */\nbody .message { align-self: flex-start; }');
    if (L.style === 'centre') out.push('/* bubbles down the middle */\nbody .message { align-self: center; }');
    if (L.style === 'document') out.push('/* document style: no bubbles, one column of text */\nbody .message { max-width: 100%; align-self: stretch; background: transparent; border: 0; box-shadow: none; backdrop-filter: none; padding: 4px 0; border-radius: 0; }\nbody .msg-header { border-bottom: 0; }');
    if (L.inputTop) out.push('/* type at the top */\nbody .chat-header { order: -2; }\nbody .input-area { order: -1; border-top: 0; border-bottom: 1px solid var(--border); }');
    for (const [k, sel, what] of HIDES) if (L.hide && L.hide[k]) out.push(`/* hidden: ${what} */\nbody ${sel} { display: none !important; }`);
    const LB = p.labels || {};
    for (const [k, sel, what] of LABELS) if (typeof LB[k] === 'string') out.push(`/* ${what} */\nbody ${sel} { content: ${JSON.stringify(LB[k])}; }`);
    const PG = p.page || {};
    if (PG.scroll === 'hide') out.push('/* no scrollbars */\nbody ::-webkit-scrollbar { width: 0; height: 0; }\nbody, body * { scrollbar-width: none; }');
    else if (PG.scroll || PG.scrollColour) {
      const w = PG.scroll === 'thin' ? 3 : PG.scroll === 'wide' ? 12 : 6; const c = PG.scrollColour || 'var(--cyan-dim)';
      out.push(`/* scrollbars */\nbody ::-webkit-scrollbar { width: ${w}px; height: ${w}px; }\nbody ::-webkit-scrollbar-thumb { background: ${c}; }\nbody, body * { scrollbar-color: ${c} transparent; scrollbar-width: ${w <= 4 ? 'thin' : 'auto'}; }`);
    }
    if (PG.selection) out.push(`/* selected text */\nbody ::selection { background: ${PG.selection}; color: ${PG.selectionText || 'var(--white)'}; }`);
    if (PG.cursor) out.push(`/* the pointer over plain areas */\nbody { cursor: ${PG.cursor}; }`);
    const T = p.type;
    if (T.size) out.push(`/* base text size */\nhtml, body { font-size: ${clamp(+T.size, 11, 22)}px; }`);
    if (T.capsTitles === false) out.push('/* titles and buttons as written, not in caps */\nbody .sidebar-header h1, body .landing-title, body .btn { text-transform: none; letter-spacing: 1px; }');
    for (const id of p.effects) { if (fxHide && id === fxId) continue; const e = fxOf(id); if (e) out.push(`/* effect: ${e.name} */\n${fxCssFor(e).trim()}`); }
    return out.join('\n\n');
  }

  function effectSelectors(css) {
    const noKeyframes = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
    const out = [];
    for (const m of noKeyframes.matchAll(/(^|\})\s*([^{}@]+?)\s*\{/g)) for (const part of m[2].split(',')) { const t = part.trim().replace(/::?[a-z-]+(\([^)]*\))?/g, '').trim(); if (t && !out.includes(t)) out.push(t); }
    return out;
  }
  function effectTouches(e) {
    const names = [];
    for (const sel of effectSelectors(fxCssFor(e))) {
      const m = /[.#]([a-z][\w-]*)/i.exec(sel); const n = m ? humanise(m[1]) : (sel === 'body' || sel === 'html' ? 'The whole page' : sel.split(/[\s>+~]/)[0]);
      if (n && !names.includes(n)) names.push(n);
    }
    return names.slice(0, 4);
  }
  function effectElements(e) {
    const els = [];
    for (const sel of effectSelectors(fxCssFor(e))) { try { for (const el of document.querySelectorAll(sel)) if (!ours(el) && !els.includes(el)) els.push(el); } catch (x) {} }
    return els;
  }

  const fxCssFor = (e) => fxCss(e, pick.fx[e.id]);
  function showFx() {
    const st = styleEl('theme-editor-demo');
    const e = fxOf(fxId);
    const kept = !!(e && pick.effects.includes(e.id) && pick.editing);
    st.textContent = e && !fxHide && !kept ? fxCssFor(e) : '';
    if (kept) apply();
    queueMarks();
  }
  function chooseFx(id) {
    if (id === fxId) return;
    clearTimeout(fxBlink); fxHide = null; unpretend();
    fxId = id;
    const e = fxOf(id);
    if (e) {
      const els = effectElements(e);
      if (els.length && !els.some(visible)) { try { els[0].scrollIntoView({ block: 'center' }); } catch (x) {} }
      showAgain(e);
      blinkFx();
    }
    showFx();
  }
  function blinkFx() {
    let n = 0;
    const step = () => { n++; fxHide = n < 4 && n % 2 ? 'blink' : null; showFx(); if (n < 4) fxBlink = setTimeout(step, 300); };
    fxBlink = setTimeout(step, 350);
  }
  function holdFx(on) { if (!fxId) return; clearTimeout(fxBlink); fxHide = on ? 'hold' : null; showFx(); }

  function showAgain(e) {
    if (!e || !e.show) return;
    const m = $('messages');
    if (e.show === 'thinking') { pretend(); return; }
    if (e.show === 'replay' && m) { const last = m.querySelector(':scope > .message:last-child'); if (last) { last.style.animation = 'none'; void last.offsetWidth; last.style.animation = ''; } return; }
    if (e.show === 'scroll' && m) { m.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => m.scrollTo({ top: m.scrollHeight, behavior: 'smooth' }), 1200); return; }
    if (e.show === 'top' && m) m.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function pretend() {
    unpretend();
    const cots = document.querySelectorAll('#messages .message-assistant .cot-block'); const c = cots[cots.length - 1];
    if (!c) return;
    fxPretend = { el: c, open: c.open, active: c.classList.contains('cot-active') };
    c.classList.add('cot-active'); c.open = true;
  }
  function unpretend() {
    if (!fxPretend) return;
    const { el, open, active } = fxPretend; fxPretend = null;
    if (!active) el.classList.remove('cot-active'); el.open = open;
  }
  function fxOnScreen(e) {
    const els = effectElements(e); const n = els.filter(visible).length;
    if (!els.length) return '<span class="te-offscreen">nothing it touches is on the page right now (SAMPLE CHAT puts a chat in; a panel shows when opened)</span>';
    return n ? `<span class="te-onscreen">${n} on screen</span>` : '<span class="te-offscreen">none on screen: scroll to one</span>';
  }
  function cssHex(v) {
    v = String(v || '').trim();
    if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
    let c = v; const m = /^var\(--([\w-]+)\)$/.exec(v); if (m) c = getComputedStyle(root).getPropertyValue('--' + m[1]).trim();
    if (/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase();
    if (/^#[0-9a-f]{3}$/i.test(c)) return ('#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]).toLowerCase();
    const r = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(c); if (r) return rgbToHex([+r[1] / 255, +r[2] / 255, +r[3] / 255]);
    return '#808080';
  }
  // GobboNet 1.8.5 (bundled copy): the original added an @import of Google
  // Fonts here, to the live page and to downloaded themes. Every font is
  // local now, so there is nothing to import.
  function importRule(p) { return ''; }


  const SAMPLE_TAG = 'theme-sample';
  const SAMPLE = [
    { role: 'user', content: 'Can you show me every kind of thing you can render? Markdown, code, a table, some math, and think out loud first.' },
    { role: 'assistant', genMs: 4321,
      reasoning: 'The user wants a sample of every renderer feature: a heading, lists, a table, a fenced code block, inline code, a quote, display and inline maths, and a link. Keep it short enough to fit on one screen.',
      content: ['## Everything at once', '', 'Here is a **bold** claim, some *emphasis*, a `inline code()` call, and a [link](https://example.com).', '',
        '1. First ordered item', '2. Second ordered item', '   - nested bullet', '   - another one', '', '> A blockquote, for the quiet moments.', '',
        '| token | value | uses |', '|---|---|---|', '| `--cyan-bright` | #00f3ff | 181 |', '| `--magenta` | #d900ff | 128 |', '',
        '```python', 'def greet(name: str) -> str:', '    """Say hello, politely."""', '    return f"Hello, {name}!"  # a comment', '', 'print(greet("Dae"))', '```', '',
        'The energy is $E = mc^2$, and in display form:', '', '$$\\int_0^\\infty e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}$$', '',
        '"Dialogue in quotes," she said, *with an action in italics*, so card-style replies can be judged too.', '',
        'And a final paragraph long enough to wrap onto more than one line at phone width, so the text colour, line height and bubble padding can all be judged on real prose rather than on a single short line.'].join('\n') },
    { role: 'user', content: 'Nice. Now a short reply, please.' },
    { role: 'assistant', genMs: 812, content: 'Short reply. Done.' },
  ];
  const SAMPLE_EXTRA = [
    { name: 'late night nonsense', pinned: true, tags: ['friends'], ago: 2, msgs: ['ok but hear me out: a goblin, but he does taxes', 'He would be excellent at it. Nobody audits a goblin twice.'] },
    { name: 'the drowned city (lore)', folder: true, tags: ['dm', 'lore'], ago: 30, msgs: ['Give me three rumours the dockhands would repeat about the bell tower.', '1. It rings on its own at low tide...'] },
    { name: 'session 12: the heist', folder: true, tags: ['dm'], ago: 50, msgs: ['We go in through the laundry.', 'The laundry door is, of course, locked.'] },
    { name: 'fix my bat file', tags: ['code'], ago: 120, msgs: ['why does it close instantly', 'Add `pause` at the end so the window stays open after the script finishes.'] },
    { name: 'recipes that are lies', ago: 400, msgs: ['Invent a soup.', 'Moonlight Broth: boil nothing, add salt, wait.'] },
  ];
  const appHas = () => typeof state !== 'undefined' && typeof createThread === 'function' && typeof getActiveThread === 'function' && typeof saveState === 'function' && typeof render === 'function';
  const sampleThreads = () => (appHas() && Array.isArray(state.threads) ? state.threads.filter((t) => t.sample === SAMPLE_TAG) : []);
  function addSample() {
    if (!appHas()) { msg('the app\'s thread functions are not reachable here'); return; }
    if (sampleThreads().length) { msg('the sample is already in the sidebar'); return; }
    try {
      let folder = null;
      if (typeof createFolder === 'function') { folder = (state.folders || []).find((f) => f.name === 'Sample campaign') || createFolder('Sample campaign'); if (folder) folder.sample = SAMPLE_TAG; }
      createThread(); const t = getActiveThread(); t.name = 'Theme sample: everything at once'; t.sample = SAMPLE_TAG; t.tags = ['sample'];
      const now = Date.now(); SAMPLE.forEach((m, i) => t.messages.push(Object.assign({}, m, { timestamp: now - (SAMPLE.length - i) * 60000 })));
      for (const e of SAMPLE_EXTRA) {
        createThread(); const th = getActiveThread();
        th.name = e.name; th.sample = SAMPLE_TAG; th.pinned = !!e.pinned; th.tags = e.tags || []; th.folderId = e.folder && folder ? folder.id : null;
        const base = Date.now() - e.ago * 60000;
        e.msgs.forEach((content, i) => th.messages.push({ role: i % 2 ? 'assistant' : 'user', content, timestamp: base + i * 30000 }));
        th.createdAt = base;
      }
      state.activeThreadId = t.id; saveState(); render(); msg('sample chat added; REMOVE SAMPLE takes it out'); setTimeout(render, 50);
    } catch (e) { msg('could not add the sample: ' + e.message); }
  }
  function removeSample() {
    if (!appHas()) return;
    try {
      const doomed = sampleThreads();
      const ids = new Set(doomed.map((t) => t.id));

      if (typeof noteChatsDeleted === 'function') noteChatsDeleted(doomed);
      state.threads = state.threads.filter((t) => !ids.has(t.id));
      if (Array.isArray(state.folders)) state.folders = state.folders.filter((f) => f.sample !== SAMPLE_TAG);
      if (ids.has(state.activeThreadId)) state.activeThreadId = null;
      saveState(); render(); msg('sample chat removed'); setTimeout(render, 50);

      if (typeof STORAGE_BACKEND !== 'undefined' && STORAGE_BACKEND === 'idb' && typeof idbDelete === 'function') {
        for (const id of ids) idbDelete('threads', id).catch(() => {});
      }
    } catch (e) { msg('could not remove the sample: ' + e.message); }
  }

  const REVEAL = 'body .thread-ctrl { max-width: 200px !important; opacity: 1 !important; }\nbody .message-actions { opacity: 1 !important; }\nbody .variant-nav { opacity: 1 !important; }';

  let applied = [];
  function styleEl(id) { let e = $(id); if (!e) { e = document.createElement('style'); e.id = id; document.head.appendChild(e); } return e; }
  function apply() {
    const imp = styleEl('theme-editor-import'), base = styleEl('theme-editor-baseline'), rules = styleEl('theme-editor-rules');
    for (const n of applied) root.style.removeProperty('--' + n);
    applied = [];
    if (!pick.editing) { imp.textContent = ''; base.textContent = ''; rules.textContent = ''; styleEl('theme-editor-reveal').textContent = pick.reveal ? REVEAL : ''; root.classList.remove('theme-editing'); renderSize(); return; }
    const ir = importRule(pick); if (imp.textContent !== ir) imp.textContent = ir;
    if (base.textContent !== BASELINE) base.textContent = BASELINE;
    rules.textContent = partRules(pick, true) + '\n' + globalRules(pick);
    styleEl('theme-editor-reveal').textContent = pick.reveal ? REVEAL : '';
    const t = derive(pick);
    for (const n in t) { root.style.setProperty('--' + n, t[n]); applied.push(n); }
    root.classList.add('theme-editing');
    renderSize();
  }

  const slug = (s) => (s || 'my-gobbonet-theme').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-gobbonet-theme';
  function settingsForFile() {
    const s = JSON.parse(JSON.stringify(pick)); delete s.editing; delete s.reveal; delete s.outlines;
    for (const id in s.parts) for (const [st] of STATES) { const o = st ? (s.parts[id] || {})[st] : s.parts[id]; if (o && o.picture) o.picture = 'in-file'; }
    return s;
  }
  function themeCss() {
    const t = derive(pick);
    const today = new Date().toISOString().slice(0, 10);
    return [
      importRule(pick) + '/* ' + (pick.name || 'My GobboNet theme') + (pick.by ? ' -- a GobboNet theme by ' + pick.by : ' -- a GobboNet theme'),
      '   Made with Gobbo Glamour v' + VERSION + ' on ' + today + '.',
      '',
      '   HOW TO USE: in GobboNet, MODS panel -> "+ Add stylesheet" -> paste this',
      '   whole file -> tick Extension Status ENABLED -> SAVE & APPLY.',
      '',
      '   To keep working on it, LOAD this file in Gobbo Glamour.',
      '   editor-settings: ' + JSON.stringify(settingsForFile()),
      '*/',
      '',
      '/* 1. The baseline: GobboNet\'s own rules, re-expressed so the colours below control everything. */',
      BASELINE.trim(),
      '',
      '/* 2. The colours and the look. */',
      ':root {',
      ...Object.keys(t).map((n) => '  --' + n + ': ' + t[n] + ';'),
      '}',
      '',
      '/* 3. The parts. */',
      partRules(pick),
      '',
      '/* 4. The whole page. */',
      globalRules(pick),
      '',
    ].join('\n');
  }
  function fileSize() { return new Blob([themeCss()]).size; }
  function download() {
    const blob = new Blob([themeCss()], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = slug(pick.name) + '.css';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    msg('downloaded ' + a.download);
  }
  async function copy() {
    try { await navigator.clipboard.writeText(themeCss()); msg('copied: paste it as a stylesheet in the MODS panel'); }
    catch (e) { msg('could not copy (the browser said no); use DOWNLOAD'); }
  }

  function load(text, filename) {
    const m = /editor-settings:\s*(\{.*?\})\s*$/m.exec(text);
    if (!m) { msg('not an editor file. LOAD takes a theme made here; any other CSS can sit under this one in the MODS panel'); return; }
    try {
      const s = JSON.parse(m[1]);
      for (const k of ['room', 'text', 'you', 'ai']) if (!/^#[0-9a-f]{6}$/i.test(s[k] || '')) throw new Error(k);
      remember();
      const f = tidy(Object.assign(fresh(), s));
      const re = /url\("(data:[^"]+)"\)\s*\/\*te-pic:([\w-]+)(?::(\w+))?\*\//g; let mm;
      while ((mm = re.exec(text))) { const o = mm[3] ? (f.parts[mm[2]] || {})[mm[3]] : f.parts[mm[2]]; if (o) o.picture = mm[1]; }
      for (const id in f.parts) for (const [st] of STATES) { const o = st ? (f.parts[id] || {})[st] : f.parts[id]; if (o && o.picture === 'in-file') delete o.picture; }
      pick = f; pick.editing = true; save(); apply(); renderRail(); msg('loaded ' + (pick.name || filename || 'the theme'));
    } catch (e) { msg('could not read the settings in that file'); }
  }

  function readPicture(file) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//.test(file.type)) { reject(new Error('not a picture')); return; }
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, MAX_PICTURE / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const keepAlpha = file.type === 'image/png' || file.type === 'image/gif' || file.type === 'image/webp';
        resolve(keepAlpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.85));
        URL.revokeObjectURL(img.src);
      };
      img.onerror = () => reject(new Error('could not read that picture'));
      img.src = URL.createObjectURL(file);
    });
  }

  let picking = false, selected = null, marksTimer = 0;
  function partAt(el) {

    let best = null, bestDepth = -1;
    for (const part of allParts()) {
      let hit = null; try { hit = el.closest(part[2]); } catch (e) {}
      if (!hit) continue;
      let depth = 0; for (let e = hit; e; e = e.parentElement) depth++;
      if (depth > bestDepth) { best = part; bestDepth = depth; }
    }
    return best;
  }

  const STATE_CLASSES = /^(active|open|on|off|selected|hidden|collapsed|visible|expanded|focus|hover|show|loading|disabled|pinned|dragging|empty|is-|has-)/;
  const humanise = (c) => NAMES[c] || c.replace(/[-_]+/g, ' ').replace(/^\w/, (x) => x.toUpperCase());

  function nameOf(e) {
    if (e.id && /^[a-z][\w-]*$/i.test(e.id)) return { sel: '#' + e.id, name: humanise(e.id), el: e };
    const cls = [...e.classList].find((c) => /^[a-z][\w-]*$/i.test(c) && !STATE_CLASSES.test(c) && c.length > 2);
    if (cls) return { sel: '.' + cls, name: humanise(cls), el: e };
    return null;
  }

  function chainAt(el) {
    const out = [];
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      if (ours(e)) return [];
      const n = nameOf(e); if (n && !out.some((o) => o.sel === n.sel)) out.push(n);
      if (out.length >= 6) break;
    }
    return out;
  }

  function knownPartOf(e) { return allParts().find((p) => { try { return e.matches(p[2]); } catch (x) { return false; } }) || null; }

  function selectElement(e, chain) {
    stateKey = '';
    const known = knownPartOf(e);
    if (known) { selected = known[0]; return known; }
    const n = nameOf(e); if (!n) return null;
    const id = 'c_' + n.sel.replace(/[^a-z0-9]+/gi, '_').toLowerCase();
    if (!pick.custom[id]) {
      const outer = (chain || []).slice(1).map((c) => c.el).map(knownPartOf).find(Boolean);
      pick.custom[id] = { name: n.name, sel: n.sel, what: outer ? 'inside ' + outer[1] : '' }; save();
    }
    selected = id; return partById(id);
  }
  let lastChain = [];
  function highlight(el, label) {
    const box = $('theme-editor-highlight'); if (!box) return;
    if (!el) { box.style.display = 'none'; return; }
    const r = el.getBoundingClientRect();
    box.style.display = 'block'; box.style.left = r.left + 'px'; box.style.top = r.top + 'px'; box.style.width = r.width + 'px'; box.style.height = r.height + 'px';
    box.firstChild.textContent = label;
  }
  const ours = (el) => el && el.closest('#theme-editor-rail, #theme-editor-tab, #theme-editor-highlight, #theme-editor-highlight2, #theme-editor-marks');
  function highlight2(el) {
    const box = $('theme-editor-highlight2'); if (!box) return;
    if (!el) { box.style.display = 'none'; return; }
    const r = el.getBoundingClientRect();
    box.style.display = 'block'; box.style.left = r.left + 'px'; box.style.top = r.top + 'px'; box.style.width = r.width + 'px'; box.style.height = r.height + 'px';
  }
  function onMove(e) {
    if (!picking) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || ours(el)) { highlight(null); highlight2(null); return; }
    const chain = chainAt(el);
    const fine = chain[0];
    const part = partAt(el); const partEl = part ? el.closest(part[2]) : null;
    if (!fine) { highlight(partEl, part ? part[1] : ''); highlight2(null); return; }
    const known = knownPartOf(fine.el);
    highlight(fine.el, known ? known[1] : fine.name);
    highlight2(partEl && partEl !== fine.el ? partEl : null);
  }
  function onClick(e) {
    if (!picking) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || ours(el)) return;
    e.preventDefault(); e.stopPropagation();
    const chain = chainAt(el);
    const target = chain[0] ? chain[0].el : (partAt(el) ? el.closest(partAt(el)[2]) : null);
    if (!target) return;
    const part = selectElement(target, chain); if (!part) return;
    lastChain = chain.map((c) => ({ sel: c.sel, name: c.name, el: c.el }));
    setPicking(false); setOpen(true); highlight2(null); flash(target, part[1]);
  }
  function onKey(e) {
    if (e.key !== 'Escape') return;
    if (picking) { setPicking(false); renderRail(); return; }
    const rail = $('theme-editor-rail');
    if (rail && !rail.classList.contains('collapsed') && !document.querySelector('.modal-backdrop.open')) setOpen(false);
  }
  function setPicking(v) { picking = v; root.classList.toggle('theme-editor-picking', v); if (!v) { highlight(null); highlight2(null); } }
  function flash(el, label) { highlight(el, label); setTimeout(() => { if (!picking) highlight(null); }, 900); }

  const MAX_MARKS = 40;
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && getComputedStyle(el).visibility !== 'hidden'; };
  function partElements(id) {
    const part = partById(id); if (!part) return [];
    let els = []; try { els = [...document.querySelectorAll(part[2])]; } catch (e) {}
    return els.filter((el) => !ours(el));
  }
  let marksRaf = 0;
  function drawMarks() {
    demoState();
    const box = $('theme-editor-marks'); if (!box) return;
    if (fxId) { const e = fxOf(fxId); const rail = $('theme-editor-rail'); if (e && rail && !rail.classList.contains('collapsed')) { drawMarksFor(effectElements(e).filter(visible).slice(0, MAX_MARKS), e.name, 'demo'); return; } }
    const rail = $('theme-editor-rail');
    const show = selected && pick.outlines && rail && !rail.classList.contains('collapsed') && !picking;
    if (!show) { box.innerHTML = ''; box.style.display = 'none'; box.classList.remove('demo'); return; }
    const part = partById(selected);
    drawMarksFor(partElements(selected).filter(visible).slice(0, MAX_MARKS), part[1], '');
  }
  function drawMarksFor(els, label, kind) {
    const box = $('theme-editor-marks'); if (!box) return;
    box.classList.toggle('demo', kind === 'demo');
    if (!els.length) { box.innerHTML = ''; box.style.display = kind === 'demo' ? 'block' : 'none'; return; }
    box.style.display = 'block';

    while (box.children.length > els.length) box.lastChild.remove();
    while (box.children.length < els.length) { const d = document.createElement('div'); d.innerHTML = '<i></i>'; box.appendChild(d); }
    els.forEach((el, i) => {
      const r = el.getBoundingClientRect(); const d = box.children[i];

      const g = kind === 'demo' ? 8 : 0;
      d.style.left = (r.left - g) + 'px'; d.style.top = (r.top - g) + 'px'; d.style.width = (r.width + 2 * g) + 'px'; d.style.height = (r.height + 2 * g) + 'px';
      d.firstChild.textContent = i === 0 ? label + (els.length > 1 ? ' x' + els.length : '') : '';
      d.firstChild.style.display = i === 0 ? '' : 'none';
      if (el === document.body || el === document.documentElement) { d.style.left = d.style.top = '4px'; d.style.width = 'calc(100vw - 8px)'; d.style.height = 'calc(100vh - 8px)'; }
    });
  }
  let lastLine = '';
  function queueMarks() { if (marksRaf) return; marksRaf = requestAnimationFrame(() => { marksRaf = 0; drawMarks(); refreshLine(); }); }
  function refreshLine() {
    if (!selected) return;
    const el = $('te-body') && $('te-body').querySelector('.te-onscreen, .te-offscreen'); if (!el) return;
    const line = onScreenLine(selected); if (line === lastLine) return;
    lastLine = line; el.parentElement.innerHTML = line;
  }
  function pulseMarks() {
    const box = $('theme-editor-marks'); if (!box) return;
    drawMarks();
    box.classList.remove('pulse'); void box.offsetWidth; box.classList.add('pulse');
  }

  function onScreenLine(id) {
    const part = partById(id); if (!part) return '';
    const n = partElements(id).filter(visible).length;
    if (n > 0) return `<span class="te-onscreen">${n === 1 ? 'outlined on screen' : n + ' on screen, outlined'}</span>`;
    const where = part[4] ? ' To see one: ' + esc(part[4]) + '.' : '';
    return `<span class="te-offscreen">None on screen right now, so you will not see changes yet.${where}</span>`;
  }

  const CSS = `
:root { --te-w: 340px; }
#theme-editor-rail {
  width: var(--te-w); min-width: var(--te-w);
  background: var(--surface); border-left: 1px solid var(--border);
  display: flex; flex-direction: column; overflow-y: auto; overflow-x: hidden;
  transition: margin-right var(--transition), opacity var(--transition);
  position: relative; z-index: 101;
  font-family: var(--font); color: var(--white);
}
#theme-editor-rail.collapsed { margin-right: calc(-1 * var(--te-w)); opacity: 0; pointer-events: none; border-left-width: 0; }
.te-head { padding: 10px 13px 9px; border-bottom: 1px solid var(--border); position: sticky; top: 0; background: var(--surface); z-index: 2; }
.te-head-row { display: flex; justify-content: space-between; gap: 8px; align-items: center; }
.te-head-switches { display: flex; gap: 5px; flex-wrap: wrap; margin-top: 8px; }
#te-pin { margin-top: 9px; display: flex; flex-direction: column; gap: 6px; }
#te-pin #te-part { width: 100%; }
.te-pickbtn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 9px 10px; cursor: pointer;
  font: inherit; font-size: 12px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase;
  background: var(--cyan-bright); color: var(--black); border: 1px solid var(--cyan-bright); border-radius: var(--radius);
  box-shadow: 0 0 12px color-mix(in srgb, var(--cyan-bright) 45%, transparent); }
.te-pickbtn i { font-style: normal; font-size: 16px; line-height: 1; }
.te-pickbtn small { font-size: 9px; font-weight: 400; letter-spacing: 1px; opacity: .75; text-transform: none; }
.te-pickbtn:hover { filter: brightness(1.12); box-shadow: 0 0 18px color-mix(in srgb, var(--cyan-bright) 70%, transparent); }
.te-pickbtn.on { background: var(--magenta); border-color: var(--magenta); animation: te-pick-pulse 1.1s ease-in-out infinite; }
@keyframes te-pick-pulse { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--magenta) 70%, transparent); } 50% { box-shadow: 0 0 0 7px transparent; } }
.te-pin-part { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; font-size: 12px; margin-top: 2px; }
.te-pin-part span { font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: var(--cyan-dim); }
.te-pin-part b { font-weight: 800; color: var(--cyan-bright); }
.te-pin-part em { font-style: normal; font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: var(--magenta); border: 1px solid color-mix(in srgb, var(--magenta) 50%, transparent); border-radius: var(--radius); padding: 0 5px; }
.te-chain { font-size: 11px; color: var(--cyan-dim); line-height: 1.9; }
.te-chain .te-btn { white-space: normal; text-align: left; }
#theme-editor-rail * { min-width: 0; }
.te-chips, .te-actions, .te-fine { max-width: 100%; }
.te-fine .te-btn { white-space: normal; text-align: left; }
.te-title { font-size: 13px; font-weight: 800; letter-spacing: 3px; text-transform: uppercase; }
.te-title::before { content: "\\25A0 "; color: var(--cyan-bright); }
.te-ver { font-size: 10px; color: var(--cyan-dim); letter-spacing: 1px; margin-top: 2px; }
.te-x { background: none; border: 1px solid var(--border); color: var(--white); border-radius: var(--radius);
  font: inherit; font-size: 15px; line-height: 1; width: 26px; height: 26px; cursor: pointer; }
.te-x:hover { border-color: var(--cyan-bright); }
.te-sec { padding: 11px 13px; border-bottom: 1px solid var(--border); }
.te-sec.te-fold > .te-label { cursor: pointer; margin-bottom: 0; }
.te-sec.te-fold > .te-label::after { content: "+"; color: var(--cyan-dim); margin-left: 8px; }
.te-sec.te-fold.open > .te-label { margin-bottom: 8px; }
.te-sec.te-fold.open > .te-label::after { content: "\\2212"; }
.te-sec.te-fold > .te-fold-body { display: none; }
.te-sec.te-fold.open > .te-fold-body { display: block; }
.te-label { font-size: 10px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: var(--cyan-dim);
  display: flex; justify-content: space-between; margin-bottom: 8px; }
.te-label b { color: var(--white); font-weight: 700; letter-spacing: 1px; margin-left: auto; }
.te-starters { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.te-starter { border: 1px solid var(--border); border-radius: var(--radius); cursor: pointer; padding: 0; overflow: hidden;
  background: var(--elevated); color: var(--white); font: inherit; font-size: 10px; letter-spacing: 1px; text-transform: uppercase; }
.te-starter:hover { border-color: var(--cyan-bright); }
.te-starter .te-sw { display: flex; height: 20px; }
.te-starter .te-sw i { flex: 1; }
.te-starter span { display: block; padding: 4px 0 5px; }
.te-row { display: grid; grid-template-columns: 58px 38px 1fr; gap: 8px; align-items: center; margin-bottom: 8px; }
.te-row label { font-size: 10px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: var(--white); }
.te-row input[type="color"], .te-verb input[type="color"] { width: 38px; min-width: 38px; height: 28px; padding: 0; border: 1px solid var(--border); border-radius: var(--radius); background: none; cursor: pointer; }
.te-row input[type="text"], .te-field input, .te-field select, .te-verb input[type="text"], .te-effect input[type="text"], .te-verb-row input[type="text"], #te-part {
  width: 100%; box-sizing: border-box; background: var(--black); color: var(--white); border: 1px solid var(--border);
  border-radius: var(--radius); font: inherit; font-size: 12px; padding: 5px 7px; }
.te-row input[type="text"]:focus, .te-field input:focus, .te-field select:focus, .te-verb input:focus, #te-part:focus { outline: none; border-color: var(--cyan-bright); }
.te-read { display: grid; grid-template-columns: 1fr auto auto; gap: 6px 10px; align-items: center; font-size: 11px; }
.te-read .te-ok { color: var(--green-neon); }
.te-read .te-low { color: var(--red-neon); font-weight: 700; }
.te-btn { background: none; border: 1px solid var(--border); color: var(--white); border-radius: var(--radius);
  font: inherit; font-size: 10px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; padding: 5px 9px; cursor: pointer; }
.te-btn:hover { border-color: var(--cyan-bright); color: var(--cyan-bright); }
.te-btn.on { background: color-mix(in srgb, var(--cyan-bright) 18%, transparent); border-color: var(--cyan-bright); color: var(--cyan-bright); }
.te-btn.fill { background: var(--cyan-bright); color: var(--black); border-color: var(--cyan-bright); }
.te-btn.fill:hover { color: var(--black); filter: brightness(1.1); }
.te-btn.small { padding: 3px 7px; }
.te-switches { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
.te-field { margin-bottom: 8px; }
.te-field > span { display: block; font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: var(--cyan-dim); margin-bottom: 4px; }
.te-slider { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.te-slider > span { font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: var(--cyan-dim); min-width: 52px; }
.te-slider input[type="range"] { flex: 1; accent-color: var(--cyan-bright); margin: 0; min-width: 0; }
.te-slider b { font-size: 11px; min-width: 38px; text-align: right; }
.te-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.te-msg { font-size: 11px; color: var(--cyan-dim); min-height: 14px; margin-top: 8px; }
.te-note { font-size: 11px; color: var(--cyan-dim); line-height: 1.5; }
.te-part-name { font-size: 12px; font-weight: 700; margin-bottom: 2px; }
.te-fine { font-size: 11px; color: var(--white); border: 1px dashed var(--cyan-dim); border-radius: var(--radius); padding: 7px 9px; margin-bottom: 8px; line-height: 1.6; }
.te-fine b { color: var(--cyan-bright); }
.te-verb { border: 1px solid var(--border); border-radius: var(--radius); padding: 8px 9px; margin-bottom: 8px; }
.te-verb.set { border-color: color-mix(in srgb, var(--cyan-bright) 55%, var(--border)); }
.te-verb-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
.te-verb-head span { font-size: 10px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; }
.te-verb-row { display: flex; gap: 6px; align-items: center; margin-bottom: 6px; }
.te-verb-row > * { min-width: 0; }
.te-chips { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 6px; }
.te-drop { border: 1px dashed var(--border); border-radius: var(--radius); padding: 12px 8px; text-align: center; font-size: 11px; color: var(--cyan-dim); cursor: pointer; margin-bottom: 6px; }
.te-drop:hover, .te-drop.over { border-color: var(--cyan-bright); color: var(--cyan-bright); }
.te-thumb { width: 100%; height: 60px; object-fit: cover; border-radius: var(--radius); border: 1px solid var(--border); display: block; margin-bottom: 6px; }
.te-tokens { display: grid; grid-template-columns: 1fr; gap: 4px; }
.te-token { display: grid; grid-template-columns: 26px 1fr auto; gap: 6px; align-items: center; font-size: 11px; }
.te-token input[type="color"] { width: 26px; height: 22px; padding: 0; border: 1px solid var(--border); border-radius: 4px; background: none; cursor: pointer; }
.te-token small { color: var(--cyan-dim); }
.te-token.own small { color: var(--cyan-bright); }
.te-effects { display: grid; grid-template-columns: 1fr; gap: 3px; }
.te-effect { font-size: 11px; cursor: pointer; padding: 5px 6px; border-radius: 4px; border: 1px solid transparent; }
.te-effect:hover { background: color-mix(in srgb, var(--cyan-bright) 8%, transparent); }
.te-effect.on .te-effect-head > span { color: var(--cyan-bright); }
.te-effect.chosen { border-color: var(--magenta); background: color-mix(in srgb, var(--magenta) 7%, transparent); cursor: default; }
.te-effect-head { display: flex; justify-content: space-between; gap: 6px; align-items: baseline; }
.te-effect-head b { color: var(--cyan-bright); font-weight: normal; font-size: 10px; letter-spacing: 1px; text-transform: uppercase; flex: none; }
.te-effect .te-touches { color: var(--magenta); }
.te-effect .te-fine { margin-top: 6px; }
.te-effect .te-note { margin-top: 4px; }
.te-slider input[type="color"] { width: 26px; height: 22px; padding: 0; border: 1px solid var(--border); border-radius: 4px; background: none; cursor: pointer; flex: none; }
.te-slider input[type="text"] { flex: 1; min-width: 0; width: auto; }
.te-verb-sub { font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: var(--cyan-dim); margin: 6px 0 4px; }
.te-states { display: flex; gap: 4px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
.te-states > span { font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: var(--cyan-dim); margin-right: 2px; }
.te-states .te-btn.set:not(.on) { border-color: color-mix(in srgb, var(--cyan-bright) 55%, var(--border)); }
.te-fonts { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.te-font { background: none; border: 1px solid var(--border); color: var(--white); border-radius: var(--radius); padding: 6px 8px; font-size: 14px; text-align: left; cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.te-font:hover { border-color: var(--cyan-dim); }
.te-font.on { border-color: var(--cyan-bright); color: var(--cyan-bright); }
.te-verb-row input[type="text"], .te-field .te-verb-row input[type="text"] { width: auto; flex: 1; }
.te-verb-sub small { text-transform: none; letter-spacing: 0; }
.te-group { font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: var(--cyan-dim); margin: 8px 0 4px; }
#theme-editor-tab {
  position: fixed; right: 0; top: 50%; transform: translateY(-50%);
  writing-mode: vertical-rl; text-orientation: mixed;
  background: color-mix(in srgb, var(--cyan-bright) 8%, transparent); border: 1px solid var(--cyan-dim); border-right: none;
  border-radius: var(--radius) 0 0 var(--radius); color: var(--cyan-bright);
  font-family: var(--font); font-size: 10px; font-weight: 800; letter-spacing: 3px;
  padding: 14px 5px; cursor: pointer; z-index: 30; transition: all var(--transition);
}
#theme-editor-tab:hover { background: color-mix(in srgb, var(--cyan-bright) 20%, transparent); color: var(--white); }
#theme-editor-tab.hidden { display: none; }
#theme-editor-highlight { position: fixed; display: none; pointer-events: none; z-index: 9000; border: 2px solid var(--cyan-bright);
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, .18); border-radius: 3px; box-sizing: border-box; }
#theme-editor-highlight2 { position: fixed; display: none; pointer-events: none; z-index: 8999; border: 1px dashed color-mix(in srgb, var(--cyan-bright) 55%, transparent); border-radius: 3px; box-sizing: border-box; }
#theme-editor-highlight > i { position: absolute; left: 0; bottom: 100%; margin-bottom: 2px; background: var(--cyan-bright); color: var(--black); font: 800 10px/1 var(--font); letter-spacing: 2px; text-transform: uppercase; padding: 4px 7px; border-radius: 3px; white-space: nowrap; font-style: normal; }
html.theme-editor-picking, html.theme-editor-picking * { cursor: crosshair !important; }
#theme-editor-marks { position: fixed; inset: 0; pointer-events: none; z-index: 8990; display: none; }
#theme-editor-marks > div { position: fixed; box-sizing: border-box; border: 2px dashed var(--cyan-bright); border-radius: 3px; opacity: .75; }
#theme-editor-marks > div > i { position: absolute; left: -2px; bottom: 100%; margin-bottom: 1px; background: var(--cyan-bright); color: var(--black); font: 800 10px/1 var(--font); letter-spacing: 2px; text-transform: uppercase; padding: 3px 6px; border-radius: 3px 3px 0 0; white-space: nowrap; font-style: normal; }
#theme-editor-marks.pulse > div { animation: te-pulse .7s ease-out 1; }
#theme-editor-marks.demo > div { border-color: var(--magenta); border-width: 1px; opacity: .6; }
#theme-editor-marks.demo > div > i { background: var(--magenta); }
@keyframes te-pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--cyan-bright) 70%, transparent); border-style: solid; } 100% { box-shadow: 0 0 0 14px transparent; border-style: dashed; } }
.te-onscreen { color: var(--green-neon); }
.te-offscreen { color: var(--orange); }
@media (max-width: 700px) {
  :root { --te-w: 88vw; }
  #theme-editor-rail { position: fixed; top: 0; right: 0; height: 100vh; z-index: 50; margin-right: 0; }
  #theme-editor-rail.collapsed { transform: translateX(105%); margin-right: 0; }
}
@media (prefers-reduced-motion: reduce) { #theme-editor-rail { transition: none; } }
`;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let msgTimer = 0;
  function msg(text) {
    const m = $('te-msg'); if (!m) return;
    m.textContent = text; clearTimeout(msgTimer); msgTimer = setTimeout(() => { if (m.textContent === text) m.textContent = ''; }, 6000);
  }
  const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB');

  const PASTE_LIMIT = 2 * 1048576;
  function renderSize() { const e = $('te-size'); if (e) { const n = fileSize(); e.textContent = 'file: ' + kb(n) + (n > PASTE_LIMIT ? ' (over the 2 MB the MODS panel takes: shrink or drop a picture)' : ''); } }

  function mount() {
    for (const id of ['theme-editor-rail', 'theme-editor-tab', 'theme-editor-styles', 'theme-editor-highlight', 'theme-editor-highlight2', 'theme-editor-marks']) { const e = $(id); if (e) e.remove(); }
    const st = document.createElement('style'); st.id = 'theme-editor-styles'; st.textContent = CSS; document.head.appendChild(st);

    const rail = document.createElement('aside'); rail.id = 'theme-editor-rail'; rail.className = 'collapsed';
    rail.innerHTML = `
      <div class="te-head">
        <div class="te-head-row">
          <div><div class="te-title">gobbo glamour</div><div class="te-ver">v${VERSION} &middot; theme editor &middot; Esc closes</div></div>
          <button class="te-x" type="button" data-act="close" title="Close (Esc)">&times;</button>
        </div>
        <div class="te-head-switches">
          <button class="te-btn small" type="button" id="te-undo" title="Take back the last change">undo</button>
          <button class="te-btn small" type="button" id="te-editing" title="Switch your whole theme off and on, to compare with how the app looked before">theme</button>
          <button class="te-btn small" type="button" id="te-outlines" title="Show or hide the dashed boxes on the chosen part">outlines</button>
          <button class="te-btn small" type="button" id="te-reveal" title="Show the controls that only appear when you hover (thread row buttons, message buttons). For editing only; not part of the theme">show hidden</button>
        </div>
        <div id="te-pin"></div>
      </div>
      <div id="te-body"></div>`;
    ($('app') || document.body).appendChild(rail);
    rail.querySelector('[data-act="close"]').addEventListener('click', () => setOpen(false));
    $('te-editing').addEventListener('click', () => { pick.editing = !pick.editing; save(); apply(); renderRail(); });
    $('te-outlines').addEventListener('click', () => { pick.outlines = !pick.outlines; save(); renderRail(); });
    $('te-reveal').addEventListener('click', () => { pick.reveal = !pick.reveal; save(); apply(); renderRail(); });
    $('te-undo').addEventListener('click', () => {
      const prev = undo.pop(); if (!prev) { msg('nothing to undo'); return; }
      pick = tidy(JSON.parse(prev)); save(); apply(); renderRail(); msg('undone');
    });

    const tab = document.createElement('button'); tab.id = 'theme-editor-tab'; tab.type = 'button'; tab.textContent = 'GLAMOUR';
    tab.addEventListener('click', () => setOpen(true));
    document.body.appendChild(tab);
    const hl = document.createElement('div'); hl.id = 'theme-editor-highlight'; hl.innerHTML = '<i></i>'; document.body.appendChild(hl);
    const hl2 = document.createElement('div'); hl2.id = 'theme-editor-highlight2'; document.body.appendChild(hl2);
    const mk = document.createElement('div'); mk.id = 'theme-editor-marks'; document.body.appendChild(mk);
    document.addEventListener('scroll', queueMarks, true);
    window.addEventListener('resize', queueMarks);
    marksTimer = setInterval(queueMarks, 400);
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKey, true);
    renderRail();
  }
  function setOpen(v) {
    const rail = $('theme-editor-rail'), tab = $('theme-editor-tab');
    if (v) renderRail();
    if (rail) rail.classList.toggle('collapsed', !v);
    if (tab) tab.classList.toggle('hidden', !!v);
    queueMarks();
  }

  const COLOURS = [['room', 'background', 'the background behind everything'], ['text', 'text', 'what you read'], ['you', 'main', 'buttons, links, your messages, labels'], ['ai', 'ai', "the AI's messages and name"]];
  const open = { foundation: true, tokens: false, look: false, layout: false, type: false, words: false, page: false, effects: false, theme: true };
  let stateKey = '';
  const part = () => { if (!selected) return {}; const s0 = pick.parts[selected] || (pick.parts[selected] = {}); return stateKey ? (s0[stateKey] || (s0[stateKey] = {})) : s0; };

  let stateDemo = [];
  function demoState() {
    for (const el of stateDemo) el.classList.remove('te-hover', 'te-active'); stateDemo = [];
    const rail = $('theme-editor-rail');
    if (!selected || !stateKey || !rail || rail.classList.contains('collapsed')) return;
    stateDemo = partElements(selected).filter(visible).slice(0, 6);
    for (const el of stateDemo) el.classList.add('te-' + stateKey);
  }
  let fontSamplesLoaded = false;
  // GobboNet 1.8.5 (bundled copy): the samples are local fonts now, so there
  // is nothing to load (the original fetched them from Google here).
  function loadFontSamples() { fontSamplesLoaded = true; }


  function renderRail() {
    const body = $('te-body'); if (!body) return;
    $('te-editing').classList.toggle('on', !!pick.editing);
    $('te-outlines').classList.toggle('on', !!pick.outlines);
    $('te-reveal').classList.toggle('on', !!pick.reveal);
    const reads = [['text', 'text on the background'], ['you', 'main colour on the background'], ['ai', 'AI colour on the background']]
      .map(([k, label]) => { const c = contrast(pick[k], pick.room); return { k, label, c, ok: c >= READABLE }; });
    const sel = selected && partById(selected); const s0 = sel ? (pick.parts[selected] || {}) : {}; const s = stateKey ? (s0[stateKey] || {}) : s0;
    const t = derive(pick);
    const fold = (id, label, inner, extra) => `
      <div class="te-sec te-fold ${open[id] ? 'open' : ''}" data-fold="${id}">
        <div class="te-label">${label}${extra ? `<b>${extra}</b>` : ''}</div>
        <div class="te-fold-body">${inner}</div>
      </div>`;
    const colourRow = (key, label, value, hint) => `
      <div class="te-verb-row" title="${esc(hint || '')}">
        <input type="color" data-part-colour="${key}" value="${value || '#808080'}">
        <input type="text" data-part-hex="${key}" value="${esc(value || '')}" placeholder="${label}" spellcheck="false" maxlength="7">
        ${value ? `<button class="te-btn small" type="button" data-part-clear="${key}">clear</button>` : ''}
      </div>`;
    const chips = (attr, key, options, current) => `<div class="te-chips">${options.map(([v, l]) => `<button class="te-btn small ${current === v ? 'on' : ''}" type="button" ${attr}="${key}" data-value="${v}">${l}</button>`).join('')}</div>`;
    const slider = (key, label, min, max, step, value, unit, fallback) => `
      <div class="te-slider"><span>${label}</span><input type="range" data-part-slider="${key}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${has(value) ? value : fallback}"><b>${has(value) ? value + unit : '-'}</b></div>`;
    const fxKnobs = (e) => (e.knobs || []).map((k) => {
      const own = !!(pick.fx[e.id] && pick.fx[e.id][k.key] !== undefined); const v = own ? pick.fx[e.id][k.key] : k.value;
      if (k.choice) return `<div class="te-slider"><span>${esc(k.label)}</span><div class="te-chips" style="margin:0">${k.choice.map((o) => `<button class="te-btn small ${o[0] === v ? 'on' : ''}" type="button" data-fx-chip="${k.key}" data-value="${esc(o[0])}">${esc(o[1])}</button>`).join('')}</div></div>`;
      if (k.colour) return `<div class="te-slider"><span>${esc(k.label)}</span><input type="color" data-fx-colour="${k.key}" value="${cssHex(v)}"><input type="text" data-fx-hex="${k.key}" value="${esc(v)}" spellcheck="false">${own ? `<button class="te-btn small" type="button" data-fx-reset="${k.key}">reset</button>` : ''}</div>`;
      return `<div class="te-slider"><span>${esc(k.label)}</span><input type="range" data-fx-knob="${k.key}" data-unit="${esc(k.unit || '')}" min="${k.min}" max="${k.max}" step="${k.step}" value="${v}"><b>${v}${esc(k.unit || '')}</b></div>`;
    }).join('');
    const pageColourRow = (key, label, value) => `
      <div class="te-verb-row" title="${esc(label)}">
        <input type="color" data-page-colour="${key}" value="${value || '#808080'}">
        <input type="text" data-page-hex="${key}" value="${esc(value || '')}" placeholder="${esc(label)}" spellcheck="false" maxlength="7">
        ${value ? `<button class="te-btn small" type="button" data-page-clear="${key}">clear</button>` : ''}
      </div>`;
    const verb = (key, label, inner, isSet) => `
      <div class="te-verb ${isSet ? 'set' : ''}">
        <div class="te-verb-head"><span>${label}</span>${isSet ? `<button class="te-btn small" type="button" data-verb-clear="${key}">clear</button>` : ''}</div>
        ${inner}
      </div>`;

    const chainLine = (() => {
      if (!sel) return '';
      const here = sel[2];
      const steps = lastChain.filter((c) => c.sel !== here && (knownPartOf(c.el) || nameOf(c.el)));
      if (!steps.length || !lastChain.some((c) => c.sel === here || (knownPartOf(c.el) || [''])[0] === selected)) return '';
      return `<div class="te-chain">in: ${steps.map((c) => { const k = knownPartOf(c.el); return `<button class="te-btn small" type="button" data-chain="${esc(c.sel)}" title="Edit this instead">${esc(k ? k[1] : c.name)}</button>`; }).join(' ')}</div>`;
    })();

    $('te-pin').innerHTML = `
      <button class="te-pickbtn ${picking ? 'on' : ''}" type="button" id="te-pick" title="${picking ? 'Click anything in the app to edit it. Esc stops.' : 'Then click anything in the app: the smallest named thing under the pointer lights up'}">${picking ? '<i>&#9673;</i> now click something <small>Esc stops</small>' : '<i>&#8982;</i> pick on screen'}</button>
      <select id="te-part" title="Or choose a part from this list">
        <option value="">${sel ? 'choose another part...' : 'or choose a part from this list...'}</option>
        ${PARTS.map((p) => `<option value="${p[0]}" ${selected === p[0] ? 'selected' : ''}>${esc(p[1])}${pick.parts[p[0]] && Object.keys(pick.parts[p[0]]).length ? ' *' : ''}</option>`).join('')}
        ${Object.keys(pick.custom).length ? `<optgroup label="smaller things you chose">${Object.keys(pick.custom).map((id) => `<option value="${id}" ${selected === id ? 'selected' : ''}>${esc(pick.custom[id].name)}${pick.parts[id] && Object.keys(pick.parts[id]).length ? ' *' : ''}</option>`).join('')}</optgroup>` : ''}
      </select>
      ${sel ? `<div class="te-pin-part"><span>editing</span><b>${esc(sel[1])}</b>${stateKey ? `<em>${stateKey === 'hover' ? 'hovered' : 'pressed'}</em>` : ''}</div>${chainLine}` : ''}`;

    const partBlock = !sel ? `<div class="te-note">Press PICK ON SCREEN, then click anything in the app. Or choose a part from the list above.</div>` : `
      <div class="te-note">${esc(sel[3])}</div>
      <div class="te-note" style="margin-bottom:8px">${onScreenLine(selected)}</div>
      ${pick.custom[selected] ? `<div class="te-note" style="margin-bottom:8px">Picked from the page (${esc(pick.custom[selected].sel)}). <button class="te-btn small" type="button" data-act="forget-part">forget it</button></div>` : ''}
      <div class="te-states"><span>when</span>${STATES.map(([k, l]) => `<button class="te-btn small ${stateKey === k ? 'on' : ''} ${k && s0[k] && Object.keys(s0[k]).length ? 'set' : ''}" type="button" data-state="${k}">${l}</button>`).join('')}</div>
      ${stateKey ? `<div class="te-note" style="margin-bottom:8px">${stateKey === 'hover' ? 'How it looks while the pointer is on it. A few copies on screen wear this look while you edit it.' : 'How it looks while pressed, or when it is the active one (the open thread, the chosen tab).'}</div>` : ''}
      ${verb('fill', 'fill', colourRow('fill', 'colour', s.fill, 'the colour behind it') +
        `<div class="te-verb-sub">gradient to <small>a second colour, for a gradient</small></div>` + colourRow('fill2', 'second colour', s.fill2, 'the gradient runs from the colour to this one') +
        (s.fill2 ? chips('data-part-chip', 'fillDir', [['135deg', 'diagonal'], ['to right', 'across'], ['to bottom', 'down'], ['45deg', 'other diagonal']], s.fillDir || '135deg') : '') +
        slider('opacity', 'solid', 10, 100, 5, s.opacity, '%', 100),
        !!(s.fill || s.fill2 || has(s.opacity)))}
      ${verb('text', 'text', colourRow('text', 'colour', s.text, 'the colour of its words') +
        slider('textSize', 'size', 8, 32, 1, s.textSize, 'px', 15) + slider('textSpacing', 'spacing', -1, 8, 0.5, s.textSpacing, 'px', 0) +
        chips('data-part-chip', 'caps', [['', 'as is'], ['on', 'CAPS'], ['off', 'no caps']], s.capsSet ? (s.caps ? 'on' : 'off') : '') +
        `<div class="te-verb-sub">font</div>` + chips('data-part-chip', 'font', [['', 'same as app'], ['mono', 'mono'], ['sans', 'sans'], ['serif', 'serif'], ['system', 'system'], ['google', 'by name']], s.font || '') +
        (s.font === 'google' ? `<div class="te-field"><input type="text" data-part-text="googleFont" value="${esc(s.googleFont || '')}" placeholder="a font on this device by name, or a look from TYPE" spellcheck="false"></div>` : '') +
        chips('data-part-chip', 'weight', [['', 'as is'], ['300', 'light'], ['400', 'normal'], ['700', 'bold']], s.weight || '') +
        slider('lineHeight', 'line height', 1, 2.4, 0.1, s.lineHeight, '', 1.5) +
        chips('data-part-chip', 'align', [['', 'as is'], ['left', 'left'], ['center', 'centre'], ['right', 'right']], s.align || '') +
        `<div class="te-verb-sub">on the letters</div>` + chips('data-part-chip', 'textShadow', [['', 'nothing'], ['soft', 'soft shadow'], ['glow', 'glow'], ['outline', 'outline'], ['none', 'none (remove stock)']], s.textShadow || '') +
        (s.textShadow && s.textShadow !== 'none' && s.textShadow !== 'soft' ? colourRow('textShadowColour', 'colour', s.textShadowColour, 'the colour of the glow or outline (same as the text if empty)') : ''),
        !!(s.text || s.textSize || has(s.textSpacing) || s.capsSet || s.font || s.weight || has(s.lineHeight) || s.align || s.textShadow))}
      ${verb('edge', 'edge', chips('data-part-chip', 'edge', [['none', 'none'], ['line', 'line'], ['dashed', 'dashed'], ['double', 'double'], ['cut', 'cut corners'], ['pill', 'pill']], s.edge) +
        colourRow('edgeColour', 'edge colour', s.edgeColour, 'the colour of the edge') + slider('edgeWidth', 'thick', 0, 8, 1, s.edgeWidth, 'px', 1) + slider('radius', 'round', 0, 40, 1, s.radius, 'px', 6) +
        `<div class="te-verb-sub">stripe <small>the thicker bar down one side (bubbles have one)</small></div>` +
        chips('data-part-chip', 'stripe', [['', 'as is'], ['none', 'none'], ['left', 'left'], ['right', 'right'], ['top', 'top'], ['bottom', 'bottom']], s.stripe || '') +
        colourRow('stripeColour', 'stripe colour', s.stripeColour, 'the colour of the stripe') + slider('stripeWidth', 'thick', 1, 16, 1, s.stripeWidth, 'px', 4),
        !!(s.edge || s.edgeColour || s.edgeWidth || has(s.radius) || s.stripe || s.stripeColour || s.stripeWidth))}
      ${verb('glow', 'glow', chips('data-part-chip', 'glow', [['none', 'none'], ['shadow', 'shadow'], ['glow', 'glow']], s.glow) + colourRow('glowColour', 'glow colour', s.glowColour, 'the colour of the light') + slider('glowSize', 'size', 2, 60, 1, s.glowSize, 'px', 12),
        !!(s.glow || s.glowColour || s.glowSize))}
      ${verb('picture', 'picture', (s.picture ? `<img class="te-thumb" src="${s.picture}" alt="">` : '') +
        `<div class="te-drop" id="te-drop">${s.picture ? 'drop another picture here, or click' : 'drop a picture here, or click to choose'}</div><input type="file" id="te-pic-file" accept="image/*" style="display:none">` +
        (s.picture ? chips('data-part-chip', 'picFit', [['cover', 'fill'], ['fit', 'fit'], ['tile', 'tile']], s.picFit || 'cover') + chips('data-part-chip', 'picPos', [['center', 'middle'], ['top', 'top'], ['bottom', 'bottom'], ['left', 'left'], ['right', 'right']], s.picPos || 'center') +
          slider('picDim', 'dim', 0, 95, 5, s.picDim, '%', 0) : ''),
        !!s.picture)}
      ${verb('pad', 'space', slider('pad', 'inside', 0, 48, 1, s.pad, 'px', 12) + slider('margin', 'around', 0, 80, 1, s.margin, 'px', 0), has(s.pad) || has(s.margin))}
      ${verb('hide', 'hide', chips('data-part-chip', 'hide', [['', 'shown'], ['on', 'hidden']], s.hide ? 'on' : '') + (s.hide ? '<div class="te-note">Gone from the page. Its outlines go with it; this chip brings it back.</div>' : ''), !!s.hide)}
      ${verb('tilt', 'tilt', slider('rotate', 'rotate', -30, 30, 1, s.rotate, '°', 0) + slider('scale', 'scale', 0.5, 1.6, 0.05, s.scale, 'x', 1) + slider('skew', 'lean', -30, 30, 1, s.skew, '°', 0), !!(+s.rotate || (has(s.scale) && +s.scale !== 1) || +s.skew))}
      ${verb('motion', 'motion', chips('data-part-chip', 'motion', [['', 'still']].concat(Object.keys(MOTIONS).map((k) => [k, k])).concat([['none', 'none (remove stock)']]), s.motion || '') +
        (s.motion && MOTIONS[s.motion] ? `<div class="te-note" style="margin-bottom:6px">${esc(MOTIONS[s.motion].what)}</div>` + slider('motionSpeed', 'one beat', 0.3, 12, 0.1, s.motionSpeed, 's', 2) : ''),
        !!s.motion)}
      ${(s.fill && s.text) ? `<div class="te-note">its words on its fill: <b style="color:${contrast(s.text, s.fill) >= READABLE ? 'var(--green-neon)' : 'var(--red-neon)'}">${contrast(s.text, s.fill).toFixed(1)}:1</b></div>` : ''}
      <div class="te-actions" style="margin-top:6px"><button class="te-btn" type="button" data-act="clear-part">clear this part</button></div>`;

    body.innerHTML = `
      <div class="te-sec">
        <div class="te-label">${sel ? 'this part' : 'parts'}</div>
        ${partBlock}
        ${appHas() ? `<div class="te-actions" style="margin-top:10px">${sampleThreads().length ? `<button class="te-btn small" type="button" data-act="sample-remove" title="Take the sample conversation and threads out of the sidebar">remove sample</button>` : `<button class="te-btn small" type="button" data-act="sample-add" title="Put a sample conversation in the sidebar: markdown, code, a table, maths, a thinking fold, tags, a pinned thread, a folder">sample chat</button>`}</div>` : ''}
      </div>
      ${fold('foundation', 'foundation', `
        <div class="te-starters" style="margin-bottom:10px">${STARTERS.map(([n, st], i) => `
          <button class="te-starter" type="button" data-starter="${i}" title="${esc(n)}: a whole look to begin from">
            <div class="te-sw"><i style="background:${st.room}"></i><i style="background:${st.text}"></i><i style="background:${st.you}"></i><i style="background:${st.ai}"></i></div>
            <span>${esc(n)}</span></button>`).join('')}
        </div>
        ${COLOURS.map(([k, label, what]) => `
          <div class="te-row" title="${esc(what)}">
            <label for="te-c-${k}" title="${esc(what)}">${label}</label>
            <input type="color" id="te-c-${k}" data-colour="${k}" value="${pick[k]}">
            <input type="text" id="te-h-${k}" data-hex="${k}" value="${pick[k]}" spellcheck="false" maxlength="7">
          </div>`).join('')}
        <div class="te-read" style="margin-top:4px">${reads.map((r) => `
          <span>${r.label}</span>
          <span class="${r.ok ? 'te-ok' : 'te-low'}">${r.c.toFixed(1)}:1 ${r.ok ? 'ok' : 'low'}</span>
          <span>${r.ok ? '' : `<button class="te-btn small" type="button" data-fix="${r.k}">fix</button>`}</span>`).join('')}
        </div>
        <div class="te-note" style="margin-top:6px">MAIN is the colour of buttons, links, labels and your messages; AI is the AI's. Every other colour is worked out from these four; 4.5:1 or more reads well.</div>`,
        reads.every((r) => r.ok) ? 'all good' : 'needs a fix')}
      ${fold('tokens', 'all colours', `
        <div class="te-note" style="margin-bottom:6px">Each follows the foundation until you set it. FOLLOW hands it back.</div>
        ${TOKEN_GROUPS.map(([g, names]) => `<div class="te-group">${g}</div><div class="te-tokens">${names.map((n) => `
          <div class="te-token ${pick.tokens[n] ? 'own' : ''}">
            <input type="color" data-token="${n}" value="${/^#[0-9a-f]{6}$/i.test(t[n]) ? t[n] : '#808080'}">
            <span>${esc(TOKEN_WHAT[n] || n)}<small> ${pick.tokens[n] ? 'yours' : 'following'}</small></span>
            ${pick.tokens[n] ? `<button class="te-btn small" type="button" data-token-follow="${n}">follow</button>` : ''}
          </div>`).join('')}</div>`).join('')}`,
        (() => { const n = Object.keys(pick.tokens).filter((k) => pick.tokens[k]).length; return n ? n + ' yours' : ''; })())}
      ${fold('look', 'look', `
        <div class="te-switches">
          <button class="te-btn ${pick.glow ? 'on' : ''}" type="button" data-toggle="glow" title="Neon light around buttons and bubbles, or plain shadows">glow ${pick.glow ? 'on' : 'off'}</button>
          <button class="te-btn ${pick.crt ? 'on' : ''}" type="button" data-toggle="crt" title="The scanlines over everything and the flickering titles">crt ${pick.crt ? 'on' : 'off'}</button>
        </div>
        <div class="te-slider"><span>round</span><input type="range" id="te-radius" min="0" max="24" step="1" value="${pick.radius}"><b>${pick.radius}px</b></div>
        <div class="te-field"><span>font</span><select id="te-font">${Object.keys(FONTS).map((f) => `<option value="${f}" ${f === pick.font ? 'selected' : ''}>${f}</option>`).join('')}</select></div>`)}
      ${fold('layout', 'layout', `
        <div class="te-field"><span>sidebar side</span>${chips('data-layout-chip', 'side', [['', 'left'], ['right', 'right']], pick.layout.side || '')}</div>
        <div class="te-slider"><span>sidebar</span><input type="range" data-layout-slider="sidebarW" data-unit="px" min="200" max="480" step="10" value="${pick.layout.sidebarW || 300}"><b>${pick.layout.sidebarW ? pick.layout.sidebarW + 'px' : 'stock'}</b></div>
        <div class="te-slider"><span>bubbles</span><input type="range" data-layout-slider="bubbleW" data-unit="%" min="40" max="100" step="5" value="${pick.layout.bubbleW || 85}"><b>${pick.layout.bubbleW ? pick.layout.bubbleW + '%' : 'stock'}</b></div>
        <div class="te-field"><span>your side</span>${chips('data-layout-chip', 'youSide', [['', 'right'], ['left', 'left']], pick.layout.youSide || '')}</div>
        <div class="te-slider"><span>avatars</span><input type="range" data-layout-slider="avatar" data-unit="x" min="0.5" max="2" step="0.1" value="${pick.layout.avatar || 1}"><b>${pick.layout.avatar ? 'x' + pick.layout.avatar : 'stock'}</b></div>
        <div class="te-slider" title="A narrower chat down the middle, like a page in a book"><span>column</span><input type="range" data-layout-slider="column" data-unit="px" min="400" max="1600" step="50" value="${pick.layout.column || 1600}"><b>${pick.layout.column ? pick.layout.column + 'px' : 'full'}</b></div>
        <div class="te-field"><span>style</span>${chips('data-layout-chip', 'style', [['', 'bubbles'], ['same', 'all on the left'], ['centre', 'centred'], ['document', 'document (no bubbles)']], pick.layout.style || '')}</div>
        <div class="te-slider"><span>gap</span><input type="range" data-layout-slider="gap" data-unit="px" min="0" max="80" step="2" value="${has(pick.layout.gap) ? pick.layout.gap : 20}"><b>${has(pick.layout.gap) ? pick.layout.gap + 'px' : 'stock'}</b></div>
        <div class="te-switches"><button class="te-btn ${pick.layout.inputTop ? 'on' : ''}" type="button" data-layout-toggle="inputTop" title="The box you type in above the messages instead of below">type at the top ${pick.layout.inputTop ? 'on' : 'off'}</button></div>
        <div class="te-field"><span>quick hides</span><div class="te-chips">${HIDES.map(([k, sel, what]) => `<button class="te-btn small ${pick.layout.hide && pick.layout.hide[k] ? 'on' : ''}" type="button" data-hide="${k}" title="${esc(what)}">${esc(what.replace(/^the /, ''))}</button>`).join('')}</div></div>
        <div class="te-actions"><button class="te-btn small" type="button" data-act="clear-layout">clear layout</button></div>`)}
      ${fold('type', 'type', `
        <div class="te-field"><span>font on this device (by name)</span><input type="text" id="te-google" value="${esc(pick.type.google || '')}" placeholder="e.g. Georgia, Segoe UI, Book serif" spellcheck="false"></div>
        <div class="te-slider"><span>text</span><input type="range" data-type-slider="size" data-unit="px" min="12" max="20" step="1" value="${pick.type.size || 15}"><b>${pick.type.size ? pick.type.size + 'px' : 'stock'}</b></div>
        <div class="te-switches"><button class="te-btn ${pick.type.capsTitles === false ? '' : 'on'}" type="button" id="te-caps">titles ${pick.type.capsTitles === false ? 'as written' : 'in caps'}</button></div>
        <div class="te-field"><span>or pick a look (shown in itself)</span><div class="te-fonts">${OFFLINE_FONTS.map(([f, stack]) => `<button class="te-font ${String(pick.type.google || '').toLowerCase() === f.toLowerCase() || OLD_GOOGLE[pick.type.google] === f ? 'on' : ''}" type="button" data-google-font="${esc(f)}" style="font-family: ${esc(stack)}">${esc(f)}</button>`).join('')}</div></div>
        <div class="te-note">Every look uses fonts your device already has, so nothing is downloaded. A look uses the first of its fonts your device has, so it can differ a little between devices.</div>`)}
      ${fold('words', 'words', `
        <div class="te-note" style="margin-bottom:8px">The little labels the app writes with CSS. Type your own, NONE for nothing, STOCK for the app's.</div>
        ${LABELS.map(([k, sel, what, stock]) => `
        <div class="te-field"><span>${esc(what)}</span>
          <div class="te-verb-row"><input type="text" data-label="${k}" value="${esc(typeof pick.labels[k] === 'string' ? pick.labels[k] : '')}" placeholder="${esc(typeof pick.labels[k] === 'string' ? '(nothing)' : stock)}" spellcheck="false" maxlength="40">
          <button class="te-btn small ${pick.labels[k] === '' ? 'on' : ''}" type="button" data-label-none="${k}">none</button>${typeof pick.labels[k] === 'string' ? `<button class="te-btn small" type="button" data-label-stock="${k}">stock</button>` : ''}</div></div>`).join('')}`,
        Object.keys(pick.labels).filter((k) => typeof pick.labels[k] === 'string').length ? Object.keys(pick.labels).filter((k) => typeof pick.labels[k] === 'string').length + ' yours' : '')}
      ${fold('page', 'page', `
        <div class="te-field"><span>scrollbars</span>${chips('data-page-chip', 'scroll', [['', 'stock'], ['thin', 'thin'], ['wide', 'wide'], ['hide', 'hidden']], pick.page.scroll || '')}</div>
        ${pageColourRow('scrollColour', 'scrollbar colour', pick.page.scrollColour)}
        <div class="te-field" style="margin-top:8px"><span>selected text</span></div>
        ${pageColourRow('selection', 'highlight colour', pick.page.selection)}
        ${pick.page.selection ? pageColourRow('selectionText', 'its text colour', pick.page.selectionText) : ''}
        <div class="te-field" style="margin-top:8px"><span>the pointer over plain areas</span>${chips('data-page-chip', 'cursor', [['', 'stock'], ['crosshair', 'crosshair'], ['cell', 'cell'], ['grab', 'hand'], ['none', 'none']], pick.page.cursor || '')}</div>`,
        Object.keys(pick.page).length ? Object.keys(pick.page).length + ' set' : '')}
      ${fold('effects', 'effects', `
        <div class="te-note" style="margin-bottom:6px">Click an effect and the app wears it while you look: what it touches is outlined, and it blinks off and on. KEEP puts it in your theme.</div>
        ${[...new Set(EFFECTS.map((e) => e.group))].map((g) => `<div class="te-group">${esc(g)}</div><div class="te-effects">${EFFECTS.filter((e) => e.group === g).map((e) => {
          const on = pick.effects.includes(e.id), chosen = fxId === e.id;
          return `<div class="te-effect ${chosen ? 'chosen' : ''} ${on ? 'on' : ''}" data-fx-row="${e.id}">
            <div class="te-effect-head"><span>${esc(e.name)}</span>${on ? '<b>kept</b>' : ''}</div>
            ${!chosen ? '' : `
            <div class="te-note">${esc(e.blurb)}</div>
            <div class="te-fine">Look for: ${esc(e.look || '')}${e.needs ? `<br><b>Needs:</b> ${esc(e.needs)}` : ''}<br><span class="te-touches">Touches: ${esc(effectTouches(e).join(', ') || 'the whole page')}</span> &middot; ${fxOnScreen(e)}</div>
            <div class="te-actions" style="margin-bottom:8px">
              <button class="te-btn ${on ? 'on' : ''}" type="button" data-act="fx-keep" title="${on ? 'Take it out of your theme' : 'Put it in your theme'}">${on ? 'kept: in your theme' : 'keep'}</button>
              <button class="te-btn" type="button" data-act="fx-hold" title="Press and hold to see the app without it">hold: without</button>
              ${e.show && e.show !== 'thinking' ? '<button class="te-btn" type="button" data-act="fx-again">show again</button>' : ''}
              <button class="te-btn" type="button" data-act="fx-done" title="Stop showing it (a kept effect stays in the theme)">done</button>
            </div>
            ${fxKnobs(e)}`}
          </div>`; }).join('')}</div>`).join('')}`,
        pick.effects.length ? pick.effects.length + ' kept' : '')}
      ${fold('theme', 'your theme', `
        <div class="te-field"><span>name</span><input type="text" id="te-name" value="${esc(pick.name)}" placeholder="My GobboNet theme" maxlength="60"></div>
        <div class="te-field"><span>by</span><input type="text" id="te-by" value="${esc(pick.by)}" placeholder="your name" maxlength="60"></div>
        <div class="te-actions">
          <button class="te-btn fill" type="button" data-act="download" title="One .css file that works on its own">download .css</button>
          <button class="te-btn" type="button" data-act="copy" title="The same text, onto the clipboard">copy</button>
          <button class="te-btn" type="button" data-act="load" title="Read a theme file made here back in">load</button>
          <button class="te-btn" type="button" data-act="reset" title="Back to stock, forget everything">reset</button>
          <span id="te-reset-confirm" style="display:none"><span class="te-note" style="display:inline">Forget everything? </span><button class="te-btn small" type="button" data-act="reset-yes">yes, reset</button> <button class="te-btn small" type="button" data-act="reset-no">no</button></span>
          <input type="file" id="te-file" accept=".css,text/css" style="display:none">
        </div>
        <div class="te-msg" id="te-msg"></div>
        <div class="te-note"><span id="te-size"></span><br>The file is the theme: paste it into the MODS panel as a stylesheet, or attach it to a post. The editor is never part of it.</div>`)}`;

    const on = (sel, ev, fn) => $('theme-editor-rail').querySelectorAll(sel).forEach((el) => el.addEventListener(ev, (e) => fn(el, e)));
    on('[data-fold] > .te-label', 'click', (l) => { const id = l.parentElement.dataset.fold; open[id] = !open[id]; l.parentElement.classList.toggle('open', open[id]); });
    $('te-pick').addEventListener('click', () => { setPicking(!picking); renderRail(); });
    $('te-part').addEventListener('change', (e) => { selected = e.target.value || null; stateKey = ''; renderRail(); if (selected) { const el = document.querySelector(partById(selected)[2]); if (el) flash(el, partById(selected)[1]); } });

    on('[data-part-colour]', 'input', (inp) => { const k = inp.dataset.partColour; change(() => { part()[k] = inp.value; }); const h = body.querySelector(`[data-part-hex="${k}"]`); if (h) h.value = inp.value; });
    on('[data-part-colour]', 'change', () => renderRail());
    on('[data-part-hex]', 'change', (inp) => {
      const k = inp.dataset.partHex; let v = inp.value.trim();
      if (!v) { change(() => { delete part()[k]; }); renderRail(); return; }
      if (!v.startsWith('#')) v = '#' + v;
      if (!/^#[0-9a-f]{6}$/i.test(v) && !/^#[0-9a-f]{3}$/i.test(v)) { msg('not a colour: try #1f6f8b'); renderRail(); return; }
      change(() => { part()[k] = rgbToHex(hexToRgb(v)); }); renderRail();
    });
    on('[data-part-clear]', 'click', (b) => { change(() => { delete part()[b.dataset.partClear]; }); renderRail(); });
    on('[data-part-chip]', 'click', (b) => {
      const k = b.dataset.partChip, v = b.dataset.value;
      change(() => { if (k === 'caps') { if (v === '') { delete part().caps; delete part().capsSet; } else { part().caps = v === 'on'; part().capsSet = true; } } else if (v === '') delete part()[k]; else if (k === 'hide') part().hide = true; else part()[k] = v; });
      renderRail();
    });
    on('[data-part-slider]', 'input', (inp) => { const k = inp.dataset.partSlider; change(() => { part()[k] = +inp.value; }); inp.nextElementSibling.textContent = inp.value + inp.dataset.unit; });
    on('[data-part-text]', 'change', (inp) => { const k = inp.dataset.partText; change(() => { const v = inp.value.trim(); if (v) part()[k] = v; else delete part()[k]; }); renderRail(); });
    on('[data-state]', 'click', (b) => { stateKey = b.dataset.state; renderRail(); });
    on('[data-part-slider]', 'change', () => renderRail());
    on('[data-verb-clear]', 'click', (b) => {
      const keys = { fill: ['fill', 'fill2', 'fillDir', 'opacity'], text: ['text', 'textSize', 'textSpacing', 'caps', 'capsSet', 'font', 'googleFont', 'weight', 'lineHeight', 'align', 'textShadow', 'textShadowColour'], pad: ['pad', 'margin'], hide: ['hide'], tilt: ['rotate', 'scale', 'skew'], motion: ['motion', 'motionSpeed'], edge: ['edge', 'edgeColour', 'edgeWidth', 'radius', 'stripe', 'stripeColour', 'stripeWidth'], glow: ['glow', 'glowColour', 'glowSize'], picture: ['picture', 'picFit', 'picDim', 'picPos'] }[b.dataset.verbClear] || [];
      change(() => { for (const k of keys) delete part()[k]; }); renderRail();
    });
    on('[data-act="clear-part"]', 'click', () => { change(() => { delete pick.parts[selected]; }); renderRail(); });
    on('[data-act="sample-add"]', 'click', () => { addSample(); renderRail(); });
    on('[data-act="sample-remove"]', 'click', () => { removeSample(); renderRail(); });
    on('[data-chain]', 'click', (b) => {
      const c = lastChain.find((x) => x.sel === b.dataset.chain); if (!c) return;
      const part = selectElement(c.el, lastChain.slice(lastChain.indexOf(c))); renderRail();
      if (part) flash(c.el, part[1]);
    });
    on('[data-act="forget-part"]', 'click', () => { change(() => { delete pick.parts[selected]; delete pick.custom[selected]; }); selected = null; renderRail(); });
    const drop = $('te-drop');
    if (drop) {
      const take = (file) => readPicture(file).then((data) => { change(() => { part().picture = data; }); renderRail(); msg('picture in: ' + kb(data.length)); }).catch((e) => msg(e.message));
      drop.addEventListener('click', () => $('te-pic-file').click());
      $('te-pic-file').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (f) take(f); e.target.value = ''; });
      drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('over'));
      drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files && e.dataTransfer.files[0]; if (f) take(f); });
    }

    on('[data-starter]', 'click', (b) => { change(() => { Object.assign(pick, STARTERS[+b.dataset.starter][1]); }); renderRail(); });
    on('[data-colour]', 'input', (inp) => { change(() => { pick[inp.dataset.colour] = inp.value; }); const h = $('te-h-' + inp.dataset.colour); if (h) h.value = inp.value; });
    on('[data-colour]', 'change', () => renderRail());
    on('[data-hex]', 'change', (inp) => {
      let v = inp.value.trim(); if (!v.startsWith('#')) v = '#' + v;
      if (!/^#[0-9a-f]{6}$/i.test(v) && !/^#[0-9a-f]{3}$/i.test(v)) { msg('not a colour: try #1f6f8b'); inp.value = pick[inp.dataset.hex]; return; }
      change(() => { pick[inp.dataset.hex] = rgbToHex(hexToRgb(v)); }); renderRail();
    });
    on('[data-fix]', 'click', (b) => { const k = b.dataset.fix; change(() => { pick[k] = readable(pick[k], pick.room, READABLE); }); renderRail(); });

    on('[data-token]', 'input', (inp) => { change(() => { pick.tokens[inp.dataset.token] = inp.value; }); });
    on('[data-token]', 'change', () => renderRail());
    on('[data-token-follow]', 'click', (b) => { change(() => { delete pick.tokens[b.dataset.tokenFollow]; }); renderRail(); });

    on('[data-toggle]', 'click', (b) => { change(() => { pick[b.dataset.toggle] = !pick[b.dataset.toggle]; }); renderRail(); });
    $('te-radius').addEventListener('input', (e) => { change(() => { pick.radius = +e.target.value; }); e.target.nextElementSibling.textContent = pick.radius + 'px'; });
    $('te-font').addEventListener('change', (e) => { change(() => { pick.font = e.target.value; }); });

    on('[data-layout-chip]', 'click', (b) => { change(() => { if (b.dataset.value === '') delete pick.layout[b.dataset.layoutChip]; else pick.layout[b.dataset.layoutChip] = b.dataset.value; }); renderRail(); });
    on('[data-layout-slider]', 'input', (inp) => { const k = inp.dataset.layoutSlider; change(() => { pick.layout[k] = +inp.value; }); inp.nextElementSibling.textContent = k === 'avatar' ? 'x' + inp.value : inp.value + inp.dataset.unit; });
    on('[data-layout-toggle]', 'click', (b) => { change(() => { const k = b.dataset.layoutToggle; if (pick.layout[k]) delete pick.layout[k]; else pick.layout[k] = true; }); renderRail(); });
    on('[data-hide]', 'click', (b) => { change(() => { const h = pick.layout.hide || (pick.layout.hide = {}); if (h[b.dataset.hide]) delete h[b.dataset.hide]; else h[b.dataset.hide] = true; }); renderRail(); });
    on('[data-act="clear-layout"]', 'click', () => { change(() => { pick.layout = {}; }); renderRail(); });

    on('[data-label]', 'change', (inp) => { change(() => { const v = inp.value; if (v === '') delete pick.labels[inp.dataset.label]; else pick.labels[inp.dataset.label] = v; }); renderRail(); });
    on('[data-label-none]', 'click', (b) => { change(() => { pick.labels[b.dataset.labelNone] = ''; }); renderRail(); });
    on('[data-label-stock]', 'click', (b) => { change(() => { delete pick.labels[b.dataset.labelStock]; }); renderRail(); });

    on('[data-page-chip]', 'click', (b) => { change(() => { if (b.dataset.value === '') delete pick.page[b.dataset.pageChip]; else pick.page[b.dataset.pageChip] = b.dataset.value; }); renderRail(); });
    on('[data-page-colour]', 'input', (inp) => { change(() => { pick.page[inp.dataset.pageColour] = inp.value; }); const h = inp.nextElementSibling; if (h) h.value = inp.value; });
    on('[data-page-colour]', 'change', () => renderRail());
    on('[data-page-hex]', 'change', (inp) => {
      const k = inp.dataset.pageHex; let v = inp.value.trim();
      if (!v) { change(() => { delete pick.page[k]; }); renderRail(); return; }
      if (!v.startsWith('#')) v = '#' + v;
      if (!/^#[0-9a-f]{6}$/i.test(v) && !/^#[0-9a-f]{3}$/i.test(v)) { msg('not a colour: try #1f6f8b'); renderRail(); return; }
      change(() => { pick.page[k] = rgbToHex(hexToRgb(v)); }); renderRail();
    });
    on('[data-page-clear]', 'click', (b) => { change(() => { delete pick.page[b.dataset.pageClear]; }); renderRail(); });

    on('[data-google-font]', 'click', (b) => { change(() => { pick.type.google = b.dataset.googleFont; }); renderRail(); });
    if (open.type) loadFontSamples();
    on('[data-fold="type"] > .te-label', 'click', () => { if (open.type) loadFontSamples(); });

    $('te-google').addEventListener('change', (e) => { change(() => { const v = e.target.value.trim(); if (v) pick.type.google = v; else delete pick.type.google; }); renderRail(); });
    on('[data-type-slider]', 'input', (inp) => { change(() => { pick.type[inp.dataset.typeSlider] = +inp.value; }); inp.nextElementSibling.textContent = inp.value + 'px'; });
    $('te-caps').addEventListener('click', () => { change(() => { pick.type.capsTitles = pick.type.capsTitles === false ? true : false; }); renderRail(); });

    on('[data-fx-row]', 'click', (row, ev) => { if (ev.target.closest('button, input, select')) return; if (fxId !== row.dataset.fxRow) { chooseFx(row.dataset.fxRow); renderRail(); } });
    on('[data-act="fx-keep"]', 'click', () => { const was = pick.effects.includes(fxId); change(() => { pick.effects = pick.effects.filter((x) => x !== fxId); if (!was) pick.effects.push(fxId); }); showFx(); renderRail(); });
    on('[data-act="fx-hold"]', 'pointerdown', (b, ev) => { ev.preventDefault(); holdFx(true); });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) on('[data-act="fx-hold"]', ev, () => holdFx(false));
    on('[data-act="fx-again"]', 'click', () => showAgain(fxOf(fxId)));
    on('[data-act="fx-done"]', 'click', () => { chooseFx(null); renderRail(); });
    const fxSet = (key, v) => { change(() => { (pick.fx[fxId] = pick.fx[fxId] || {})[key] = v; }); showFx(); };
    const fxReset = (key) => { change(() => { if (pick.fx[fxId]) delete pick.fx[fxId][key]; }); showFx(); renderRail(); };
    on('[data-fx-knob]', 'input', (inp) => { fxSet(inp.dataset.fxKnob, +inp.value); inp.nextElementSibling.textContent = inp.value + inp.dataset.unit; });
    on('[data-fx-colour]', 'input', (inp) => { fxSet(inp.dataset.fxColour, inp.value); inp.nextElementSibling.value = inp.value; });
    on('[data-fx-colour]', 'change', () => renderRail());
    on('[data-fx-hex]', 'change', (inp) => {
      let v = inp.value.trim(); if (!v) { fxReset(inp.dataset.fxHex); return; }
      if (/^var\(--[\w-]+\)$/.test(v)) { fxSet(inp.dataset.fxHex, v); renderRail(); return; }
      if (!v.startsWith('#')) v = '#' + v;
      if (!/^#[0-9a-f]{6}$/i.test(v) && !/^#[0-9a-f]{3}$/i.test(v)) { msg('not a colour: try #1f6f8b'); renderRail(); return; }
      fxSet(inp.dataset.fxHex, rgbToHex(hexToRgb(v))); renderRail();
    });
    on('[data-fx-chip]', 'click', (b) => { fxSet(b.dataset.fxChip, b.dataset.value); renderRail(); });
    on('[data-fx-reset]', 'click', (b) => fxReset(b.dataset.fxReset));

    $('te-name').addEventListener('input', (e) => { pick.name = e.target.value; save(); });
    $('te-by').addEventListener('input', (e) => { pick.by = e.target.value; save(); });
    on('[data-act="download"]', 'click', download);
    on('[data-act="copy"]', 'click', copy);
    on('[data-act="load"]', 'click', () => $('te-file').click());
    $('te-file').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; f.text().then((txt) => load(txt, f.name)); e.target.value = ''; });
    on('[data-act="reset"]', 'click', (b) => { b.style.display = 'none'; $('te-reset-confirm').style.display = ''; });
    on('[data-act="reset-no"]', 'click', () => renderRail());
    on('[data-act="reset-yes"]', 'click', () => {
      remember(); pick = fresh(); selected = null; try { localStorage.removeItem(KEY); } catch (e) {} apply(); renderRail(); msg('back to stock (UNDO brings it back)');
    });
    renderSize();
    queueMarks();
  }

  function uninstall() {
    setPicking(false);
    clearInterval(marksTimer); cancelAnimationFrame(marksRaf); clearTimeout(fxBlink); unpretend();
    for (const el of stateDemo) el.classList.remove('te-hover', 'te-active'); stateDemo = [];
    const fs = $('te-font-samples'); if (fs) fs.remove();
    document.removeEventListener('scroll', queueMarks, true);
    window.removeEventListener('resize', queueMarks);
    for (const n of applied) root.style.removeProperty('--' + n);
    applied = [];
    root.classList.remove('theme-editing');
    document.removeEventListener('mousemove', onMove, true);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('keydown', onKey, true);
    for (const id of ['theme-editor-rail', 'theme-editor-tab', 'theme-editor-styles', 'theme-editor-highlight', 'theme-editor-highlight2', 'theme-editor-marks', 'theme-editor-import', 'theme-editor-baseline', 'theme-editor-rules', 'theme-editor-reveal', 'theme-editor-demo']) { const e = $(id); if (e) e.remove(); }
    if (window.themeEditor && window.themeEditor.version === VERSION) delete window.themeEditor;
  }

  apply();
  mount();

  setTimeout(apply, 500);
  window.themeEditor = {
    version: VERSION, uninstall, open: () => setOpen(true), css: themeCss, derive: () => derive(pick), pick: () => pick,
    parts: PARTS.map((p) => p[0]), effects: EFFECTS.map((e) => e.id),
    select: (id) => { selected = partById(id) ? id : null; renderRail(); },
    addPart: (sel, name) => { const id = 'c_' + sel.replace(/[^a-z0-9]+/gi, '_').toLowerCase(); pick.custom[id] = { name, sel, what: '' }; save(); selected = id; renderRail(); return id; },
    chain: () => lastChain.map((c) => ({ sel: c.sel, name: c.name })),
    set: (changes) => { change(() => { Object.assign(pick, changes); }); renderRail(); },
    setPart: (id, changes) => { change(() => { pick.parts[id] = Object.assign(pick.parts[id] || {}, changes); }); renderRail(); },
    picking: (v) => { setPicking(!!v); renderRail(); },
    effect: (id) => { chooseFx(id || null); renderRail(); },
    state: (k) => { stateKey = k || ''; renderRail(); },
    setState: (id, k, changes) => { change(() => { const s0 = pick.parts[id] || (pick.parts[id] = {}); s0[k] = Object.assign(s0[k] || {}, changes); }); renderRail(); },
    setEffect: (id, knobs) => { change(() => { pick.fx[id] = Object.assign(pick.fx[id] || {}, knobs); }); showFx(); renderRail(); },
    effectCss: (id) => { const e = fxOf(id); return e ? fxCssFor(e) : ''; },
    load,
  };
})();
