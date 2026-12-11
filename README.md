# Azul — play the RL search bot and heuristic-v2 in your browser

**Play:** https://emilphilipp.github.io/azul/ · **Bot vs bot benchmark:** https://emilphilipp.github.io/azul/bench.html

Everything runs in your browser. Nothing is sent to a server or stored.

* **Game, rules, heuristic bots and table UI:** the original [valeeb/azulAI](https://github.com/valeeb/azulAI) code,
  unchanged.
  * The Python package runs via [Pyodide](https://pyodide.org) (`azul_ai.zip`).
  * `app.js` and `styles.css` are the original files.
  * `local-api.js` answers the page's `/api` calls in the browser instead of a server.
* **RL bot ("Alphazero bot"):** an AlphaZero-style policy/value network (`bot.azn`) plus a search bounded to the current
  round, compiled from Rust to WebAssembly (`azul_bot.wasm`).
  * It receives only public information: both boards, factories, center, turn data and the bag *composition*.
  * It never sees the bag order or the random-generator state, and never simulates a refill.
* **Search steps per move:** 1,024 by default. Add `?sims=4096` to the URL for a stronger, slower bot.

This repo only holds the built site.
