// Serves the game's /api calls inside the browser: the original azulAI Python code runs in Pyodide and the RL bot
// runs as WebAssembly. Loaded before app.js; app.js itself is unchanged.
(() => {
  const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.29.5/full/";
  const params = new URLSearchParams(location.search);
  window.AZUL_API_BASE = "";
  let wasm = null;
  const put = (bytes) => {
    const p = wasm.azul_alloc(bytes.length);
    new Uint8Array(wasm.memory.buffer, p, bytes.length).set(bytes);
    return p;
  };
  window.azulBotChoose = (stateBytes, sims) => {
    const bytes = Uint8Array.from(stateBytes);
    const a = wasm.azul_choose(put(bytes), bytes.length, sims);
    if (a < 0) throw new Error("bot failed");
    return a;
  };
  window.azulReady = (async () => {
    const script = document.createElement("script");
    script.src = PYODIDE + "pyodide.js";
    document.head.appendChild(script);
    await new Promise((ok, fail) => { script.onload = ok; script.onerror = fail; });
    const [pyodide, zip, wasmBytes, net] = await Promise.all([
      loadPyodide({ indexURL: PYODIDE }),
      fetch("azul_ai.zip").then((r) => r.arrayBuffer()),
      fetch("azul_bot.wasm").then((r) => r.arrayBuffer()),
      fetch("bot.azn").then((r) => r.arrayBuffer()),
    ]);
    wasm = (await WebAssembly.instantiate(wasmBytes, {})).instance.exports;
    if (wasm.azul_load_net(put(new Uint8Array(net)), net.byteLength) !== 0) throw new Error("could not load bot weights");
    pyodide.unpackArchive(zip, "zip");
    const web = pyodide.pyimport("azul_web");
    if (params.get("sims")) web.SIMS.set("value", parseInt(params.get("sims"), 10));
    return web;
  })();
  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === "string" ? input : input.url, location.href);
    const at = url.pathname.indexOf("/api/");
    if (at < 0) return nativeFetch(input, init);
    const web = await window.azulReady;
    await new Promise((r) => setTimeout(r, 0));
    const [status, payload] = JSON.parse(web.handle(init.method || "GET", url.pathname.slice(at), init.body || ""));
    return new Response(JSON.stringify(payload), { status, headers: { "Content-Type": "application/json" } });
  };
})();
