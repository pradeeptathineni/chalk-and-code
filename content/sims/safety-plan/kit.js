// safety-plan/kit.js - Small helpers shared by the security course's practice tools: building page pieces, and asking the lesson page to keep work.

const SafeKit = {
  // h("p", { class: "small" }, "words", child) builds one element. A key starting with "on" is a listener; text is always set as text.
  h(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === false || value === null || value === undefined) continue;
      if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else if (key === "class") node.className = value;
      else if (key in node && typeof value === "boolean") node[key] = value;
      else node.setAttribute(key, value === true ? "" : value);
    }
    for (const child of children.flat(Infinity)) if (child !== null && child !== undefined && child !== false) node.append(child);
    return node;
  },
  // The same order every time for the same seed, so a page doesn't jump when it is drawn again
  shuffled(list, seed) {
    const out = list.map((item, at) => ({ item, at }));
    let state = (seed * 2654435761) >>> 0 || 1;
    for (let i = out.length - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = state % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  },
  // Inside a lesson the frame can save nothing, so it asks the page (bright's "keep this" messages) and waits to hear what was kept before.
  // onRestore gets the kept state and text, both untrusted, once. keep() sends only after that, and only when asked to.
  keeper({ name, onRestore, onStatus }) {
    const framed = window.parent !== window;
    let ready = !framed, last = "";
    if (framed) window.addEventListener("message", ({ source, data }) => {
      if (source !== window.parent || !data || typeof data !== "object") return;
      if (data.sim === "restore" && !ready) {
        ready = true;
        if (data.found !== false && data.state && typeof data.state === "object") onRestore(data.state, typeof data.text === "string" ? data.text.slice(0, 8000) : "");
      } else if (data.sim === "kept") onStatus(data.saved === true ? "Saved in your notebook." : data.why === "look" ? "" : data.handed ? "Look for the file in your downloads." : "Not saved here: nobody is signed in. \"Keep a copy\" still hands you the page.");
    });
    return {
      framed,
      keep(state, text, download = false) {
        const sum = JSON.stringify(state) + text;
        if (!framed || !ready || (sum === last && !download) || text.length > 8000) return;
        last = sum;
        window.parent.postMessage({ sim: "keep", name, state, text, ...(download ? { download: true } : {}) }, location.origin);
      },
    };
  },
};
