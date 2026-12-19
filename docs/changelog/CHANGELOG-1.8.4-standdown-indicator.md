# Standing down is not offline

Asked for on 11 December 2026 (from Discord requests): "Change our
indicators to note between genuinely offline and standing down for less
jumpscares that users aren't connecting".

When idle stand-down unloads the model to free memory, the page used to
show it as a fault: a red dot and "Error: HTTP 503" in the top bar, and
"OFFLINE — llama-server is not responding" on the home screen. Nothing was
wrong; the next message reloads the model.

Now there are three looks:

- **Standing down:** a hollow, unlit blue dot and "Standing down" in the top
  bar, and "STANDING DOWN — the model is unloaded to free memory; your next
  message reloads it" on the home screen. Hovering explains it.
- **Loading:** while the model reloads (after a stand-down or a switch), a
  magenta dot and "Loading model..." instead of "Error: HTTP 503". Hovering
  names the model.
- **Offline:** GobboNet or llama-server unreachable, or a load that failed.
  Red, exactly as before ("No connection", "Error: HTTP 502", "OFFLINE —
  ..." with the advice).

The page tells them apart from /swap-status's phase (stood_down, starting,
error) and, for a server that can't answer that, from the 503 the proxy
already gives a health check while stood down ("the model is stood down to
free VRAM"). No server change.

Also: a scheduled message now goes out while the model is stood down (it
reloads the model, as a typed message does). Before, the scheduler treated
stand-down as offline and waited until someone woke the model by hand.

The Idle Stand-Down "?" note in CONFIG says what the top bar shows.

Files: js/11-search.js (connectionIndicator, serverStandingDown,
checkConnection), js/13-dashboard.js (offlineStatusHtml), js/22-scheduler.js,
css/04-chat.css, css/09-dashboard.css, chat.html,
tests/test-standdown-indicator.mjs.
