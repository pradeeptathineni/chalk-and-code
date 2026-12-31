// code-pad/turtle.js - Python's turtle module for the code pad: the same names and behavior, drawn by pad.js.
// A program records what it draws in a scene (plain data, so tests can read it), and asks for timers, keys, and
// clicks the way real turtle programs do. Coordinates follow Python: (0, 0) is the middle, y grows upward, and
// headings are in degrees, counterclockwise from east. The pad's board is 400 by 400, as after turtle.setup(400, 400).

(() => {
  const { PyFloat, PyTuple, PyObject, PyFunc, PyBuiltin, MODULES, util } = globalThis.Py;
  const { want, needNum, needStr, toNum, isNum, truthy, fn, err, items } = util;

  // The color names Python's turtle and a browser both know
  const COLORS = new Set(("black white red green blue yellow orange purple pink brown gray grey cyan magenta gold silver navy maroon olive teal lime aqua fuchsia " +
    "violet indigo turquoise tan salmon coral khaki orchid plum crimson tomato chocolate beige ivory lavender skyblue lightblue lightgreen lightgray lightgrey darkblue " +
    "darkgreen darkred darkgray darkgrey darkorange hotpink deeppink limegreen forestgreen seagreen royalblue steelblue slateblue dodgerblue firebrick sienna peru " +
    "goldenrod greenyellow springgreen aquamarine midnightblue slategray dimgray wheat linen snow azure").split(" "));
  const SHAPES = ["arrow", "turtle", "circle", "square", "triangle", "classic"];
  const KEYS = new Set(["Up", "Down", "Left", "Right", "space", "Return", "Escape", "BackSpace", "Tab"]);

  function color(v) {
    if (typeof v === "string") {
      const s = v.trim().toLowerCase().replace(/ /g, "");
      if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(s) || COLORS.has(s)) return s;
      throw err("TurtleGraphicsError", `bad color string: ${v}. Use a name such as "red", or "#ff0000"`);
    }
    if (v instanceof PyTuple && v.items.length === 3 && v.items.every(isNum)) {
      const rgb = v.items.map(toNum);
      if (rgb.some((c) => c < 0 || c > 1)) throw err("TurtleGraphicsError", `bad color sequence: ${Py.repr(v)}. Each part runs from 0 to 1`);
      return "#" + rgb.map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("");
    }
    throw err("TurtleGraphicsError", `bad color arguments: ${Py.repr(v)}`);
  }
  const float = (x) => new PyFloat(Math.abs(x) < 1e-9 ? 0 : Math.round(x * 1e9) / 1e9);
  // A point given as two numbers, a tuple, or another turtle
  function point(name, args) {
    if (args.length === 1 && args[0] instanceof PyObject && args[0].state) return [args[0].state.x, args[0].state.y];
    if (args.length === 1 && (args[0] instanceof PyTuple || Array.isArray(args[0]))) args = items(args[0]);
    if (args.length !== 2) throw err("TypeError", `${name}() needs an x and a y`);
    return [needNum(args[0], name), needNum(args[1], name)];
  }

  function newScene() {
    return { size: 400, bg: "white", items: [], turtles: [], tracer: true, timers: [], keys: new Map(), releases: new Map(), click: null, listening: false, queue: [], clock: 0, loop: false, title: "" };
  }
  function newTurtle(scene) {
    const t = { id: scene.turtles.length, x: 0, y: 0, heading: 0, down: true, pen: "black", fill: "black", width: 1, visible: true, shape: "classic", sx: 1, sy: 1, speed: 3, filling: null, used: true };
    scene.turtles.push(t);
    return t;
  }

  // Everything one turtle can do. The module's own functions are these, bound to the first turtle
  function turtleApi(m, scene, t) {
    // A pause after each move, so the drawing can be watched. No pause at speed 0 or with the tracer off
    function* pause(distance, angle = 0) {
      if (!scene.tracer || t.speed === 0) return;
      const ms = Math.min(600, (distance / (30 * t.speed) + angle / (90 * t.speed)) * 100);
      if (ms >= 1) yield { state: "sleep", ms };
    }
    function* moveTo(x, y) {
      const d = Math.hypot(x - t.x, y - t.y);
      if (t.down && d > 0) scene.items.push({ k: "line", by: t.id, x1: t.x, y1: t.y, x2: x, y2: y, color: t.pen, width: t.width });
      t.x = x; t.y = y;
      if (t.filling) t.filling.points.push([x, y]);
      yield* pause(d);
    }
    function* forward(d) { const a = (t.heading * Math.PI) / 180; yield* moveTo(t.x + d * Math.cos(a), t.y + d * Math.sin(a)); }
    function* turn(deg) { t.heading = (((t.heading + deg) % 360) + 360) % 360; yield* pause(0, Math.abs(deg)); }
    const g = (name, f) => fn(name, f, { gen: true });
    const one = (name, f) => g(name, function* (a) { want(name, a, 1); yield* f(needNum(a[0], name)); return null; });
    const set = (name, f) => fn(name, (a, kw) => f(a, kw) ?? null);
    const api = {
      forward: one("forward", forward), backward: one("backward", (d) => forward(-d)),
      left: one("left", turn), right: one("right", (d) => turn(-d)),
      goto: g("goto", function* (a) { const [x, y] = point("goto", a); yield* moveTo(x, y); return null; }),
      setx: one("setx", (x) => moveTo(x, t.y)), sety: one("sety", (y) => moveTo(t.x, y)),
      setheading: one("setheading", (d) => turn(d - t.heading)),
      home: g("home", function* () { yield* moveTo(0, 0); t.heading = 0; return null; }),
      // A circle is many short steps, with its center `radius` to the turtle's left
      circle: g("circle", function* (a, kw) {
        want("circle", a, 1, 2);
        const r = needNum(a[0], "circle"), extent = needNum(a[1] ?? kw.extent ?? 360, "circle");
        const steps = Math.max(4, Math.min(72, Math.round((Math.abs(r) / 4 + 12) * Math.abs(extent) / 360))), w = extent / steps, len = 2 * r * Math.sin((w * Math.PI) / 360);
        const speed = t.speed, tracer = scene.tracer;
        t.heading += w / 2;
        for (let i = 0; i < steps; i++) { yield* forward(len); t.heading += i < steps - 1 ? w : 0; }
        t.heading = (((t.heading + w / 2) % 360) + 360) % 360;
        t.speed = speed; scene.tracer = tracer;
        return null;
      }),
      dot: set("dot", (a) => { want("dot", a, 0, 2); const size = a.length && isNum(a[0]) ? toNum(a[0]) : Math.max(t.width + 4, t.width * 2); const c = a.length && !isNum(a[0]) ? a[0] : a[1]; scene.items.push({ k: "dot", by: t.id, x: t.x, y: t.y, size, color: c === undefined ? t.pen : color(c) }); }),
      stamp: set("stamp", () => { scene.items.push({ k: "stamp", by: t.id, x: t.x, y: t.y, heading: t.heading, shape: t.shape, sx: t.sx, sy: t.sy, color: t.fill, outline: t.pen }); }),
      write: set("write", (a, kw) => {
        want("write", a, 1, 4);
        const font = kw.font ?? a[3], size = font instanceof PyTuple && isNum(font.items[1]) ? toNum(font.items[1]) : 8;
        const style = font instanceof PyTuple && typeof font.items[2] === "string" ? font.items[2] : "normal";
        scene.items.push({ k: "text", by: t.id, x: t.x, y: t.y, text: Py.str(a[0]), color: t.pen, align: needStr(kw.align ?? a[2] ?? "left", "write"), size, bold: style.includes("bold") });
      }),
      penup: set("penup", () => { t.down = false; }), pendown: set("pendown", () => { t.down = true; }),
      isdown: fn("isdown", () => t.down),
      pensize: fn("pensize", (a) => { want("pensize", a, 0, 1); if (!a.length) return t.width; t.width = Math.max(0, needNum(a[0], "pensize")); return null; }),
      pencolor: fn("pencolor", (a) => { if (!a.length) return t.pen; t.pen = color(a.length === 3 ? new PyTuple(a) : a[0]); return null; }),
      fillcolor: fn("fillcolor", (a) => { if (!a.length) return t.fill; t.fill = color(a.length === 3 ? new PyTuple(a) : a[0]); return null; }),
      color: fn("color", (a) => { if (!a.length) return new PyTuple([t.pen, t.fill]); if (a.length === 3) t.pen = t.fill = color(new PyTuple(a)); else { want("color", a, 1, 2); t.pen = color(a[0]); t.fill = color(a[1] ?? a[0]); } return null; }),
      begin_fill: set("begin_fill", () => { t.filling = { k: "fill", by: t.id, points: [[t.x, t.y]], color: t.fill }; scene.items.push(t.filling); }),
      end_fill: set("end_fill", () => { if (t.filling) { t.filling.color = t.fill; t.filling.done = true; } t.filling = null; }),
      clear: set("clear", () => { scene.items = scene.items.filter((i) => i.by !== t.id); t.filling = null; }),
      reset: set("reset", () => { scene.items = scene.items.filter((i) => i.by !== t.id); Object.assign(t, { x: 0, y: 0, heading: 0, down: true, pen: "black", fill: "black", width: 1, visible: true, filling: null }); }),
      hideturtle: set("hideturtle", () => { t.visible = false; }), showturtle: set("showturtle", () => { t.visible = true; }),
      isvisible: fn("isvisible", () => t.visible),
      shape: fn("shape", (a) => { want("shape", a, 0, 1); if (!a.length) return t.shape; if (!SHAPES.includes(a[0])) throw err("TurtleGraphicsError", `There is no shape named ${a[0]}. The shapes are ${SHAPES.join(", ")}`); t.shape = a[0]; return null; }),
      shapesize: fn("shapesize", (a, kw) => { const w = a[0] ?? kw.stretch_wid, l = a[1] ?? kw.stretch_len ?? w; if (w === undefined) return new PyTuple([float(t.sy), float(t.sx), 1]); t.sy = needNum(w, "shapesize"); t.sx = needNum(l, "shapesize"); return null; }, { kw: true }),
      speed: fn("speed", (a) => { want("speed", a, 0, 1); if (!a.length) return t.speed; const names = { fastest: 0, fast: 10, normal: 6, slow: 3, slowest: 1 }; const s = typeof a[0] === "string" ? names[a[0]] ?? 3 : needNum(a[0], "speed"); t.speed = s > 10 || s < 0.5 ? 0 : Math.round(s); return null; }),
      xcor: fn("xcor", () => float(t.x)), ycor: fn("ycor", () => float(t.y)),
      position: fn("position", () => new PyTuple([float(t.x), float(t.y)])),
      heading: fn("heading", () => float(t.heading)),
      distance: fn("distance", (a) => { const [x, y] = point("distance", a); return float(Math.hypot(x - t.x, y - t.y)); }),
      towards: fn("towards", (a) => { const [x, y] = point("towards", a); return float(((Math.atan2(y - t.y, x - t.x) * 180) / Math.PI + 360) % 360); }),
    };
    // Python's short names for the same things
    const ALIAS = { fd: "forward", bk: "backward", back: "backward", lt: "left", rt: "right", setpos: "goto", setposition: "goto", seth: "setheading", pu: "penup", up: "penup", pd: "pendown",
      down: "pendown", width: "pensize", ht: "hideturtle", st: "showturtle", pos: "position", turtlesize: "shapesize" };
    for (const [short, long] of Object.entries(ALIAS)) api[short] = api[long];
    return api;
  }

  // What belongs to the window: its color, the tracer, timers, keys, and clicks
  function screenApi(m, scene) {
    const callable = (f, name) => { if (f !== null && !(f instanceof PyFunc) && !(f instanceof PyBuiltin)) throw err("TypeError", `${name}() needs a function's name, without brackets after it`); return f; };
    const api = {
      bgcolor: fn("bgcolor", (a) => { if (!a.length) return scene.bg; scene.bg = color(a.length === 3 ? new PyTuple(a) : a[0]); return null; }),
      tracer: fn("tracer", (a) => { want("tracer", a, 0, 2); if (!a.length) return scene.tracer ? 1 : 0; scene.tracer = truthy(a[0]); return null; }),
      update: fn("update", function* () { yield { state: "frame" }; return null; }, { gen: true }),
      delay: fn("delay", () => null),
      ontimer: fn("ontimer", (a, kw) => { want("ontimer", a, 1, 2); scene.timers.push({ f: callable(a[0], "ontimer"), at: scene.clock + Math.max(0, needNum(a[1] ?? kw.t ?? 0, "ontimer")) }); return null; }, { kw: true }),
      onkeypress: fn("onkeypress", (a, kw) => { want("onkeypress", a, 1, 2); key(scene.keys, a[0], a[1] ?? kw.key ?? null, "onkeypress"); return null; }, { kw: true }),
      onkeyrelease: fn("onkeyrelease", (a, kw) => { want("onkeyrelease", a, 2); key(scene.releases, a[0], a[1], "onkeyrelease"); return null; }),
      listen: fn("listen", () => { scene.listening = true; return null; }),
      onscreenclick: fn("onscreenclick", (a) => { want("onscreenclick", a, 1, 2); scene.click = callable(a[0], "onscreenclick"); return null; }),
      title: fn("title", (a) => { want("title", a, 1); scene.title = Py.str(a[0]); return null; }),
      setup: fn("setup", () => null, { kw: true }), screensize: fn("screensize", () => null, { kw: true }),
      window_width: fn("window_width", () => scene.size), window_height: fn("window_height", () => scene.size),
      mainloop: fn("mainloop", () => { scene.loop = true; return null; }),
      exitonclick: fn("exitonclick", () => { scene.loop = true; return null; }),
      bye: fn("bye", () => { scene.timers = []; scene.keys.clear(); scene.releases.clear(); scene.click = null; scene.loop = false; throw err("SystemExit", ""); }),
      clearscreen: fn("clearscreen", () => { scene.items = []; scene.bg = "white"; scene.timers = []; scene.keys.clear(); scene.click = null; return null; }),
    };
    function key(table, f, name, who) {
      if (name === null) throw err("TypeError", `${who}() needs the key's name too, like ${who}(jump, "space")`);
      needStr(name, who);
      if (name.length !== 1 && !KEYS.has(name)) throw err("TurtleGraphicsError", `bad event type or keysym "${name}". Key names are single characters, or ${[...KEYS].slice(0, 6).join(", ")}`);
      if (callable(f, who) === null) table.delete(name); else table.set(name, f);
    }
    api.onkey = api.onkeyrelease; api.onclick = api.onscreenclick; api.done = api.mainloop;
    return api;
  }

  MODULES.turtle = (m) => {
    const scene = (m.turtle = newScene());
    const screen = screenApi(m, scene), pen = newTurtle(scene), first = turtleApi(m, scene, pen);
    // As in Python, the first turtle only appears once a program uses turtle.forward() and the like, not when it makes its own turtles
    pen.used = false;
    for (const [name, f] of Object.entries(first)) first[name] = new PyBuiltin(f.name, (a, kw, mm) => { pen.used = true; return f.fn(a, kw, mm); }, { gen: f.gen });
    const make = (kind, attrs, state) => { const o = new PyObject(kind, new Map(Object.entries(attrs))); o.state = state; return o; };
    return {
      ...first, ...screen,
      Turtle: fn("Turtle", (a, kw) => { const t = newTurtle(scene); const s = a[0] ?? kw.shape; if (s !== undefined) { if (!SHAPES.includes(s)) throw err("TurtleGraphicsError", `There is no shape named ${s}`); t.shape = s; } return make("Turtle", { ...turtleApi(m, scene, t), ...{ onclick: fn("onclick", () => null) } }, t); }, { kw: true }),
      Screen: fn("Screen", () => make("Screen", screen)),
    };
  };

  // ---- The pad's side: time, keys, and clicks reach the program through a queue of calls to make
  const turtle = {
    // Move the scene's clock forward and queue every timer that has come due
    tick(scene, ms) {
      scene.clock += ms;
      const due = scene.timers.filter((t) => t.at <= scene.clock).sort((a, b) => a.at - b.at);
      scene.timers = scene.timers.filter((t) => t.at > scene.clock);
      for (const t of due) scene.queue.push({ f: t.f, args: [] });
    },
    key(scene, name, released = false) { const f = (released ? scene.releases : scene.keys).get(name); if (f && scene.listening) scene.queue.push({ f, args: [] }); return Boolean(f); },
    click(scene, x, y) { if (scene.click) scene.queue.push({ f: scene.click, args: [new PyFloat(x), new PyFloat(y)] }); },
    // Is the program still waiting for something to happen?
    alive: (scene) => scene.queue.length > 0 || scene.timers.length > 0 || ((scene.keys.size > 0 || scene.releases.size > 0) && scene.listening) || scene.click !== null,
    // Without a screen: let `ms` of time pass in steps, pressing keys on the way. For tests of games
    play(m, { ms = 1000, step = 20, keys = [], maxSteps = 500000 } = {}) {
      const scene = m.turtle;
      if (!scene) return { error: null };
      m.steps = 0; m.maxSteps = maxSteps;
      for (let now = 0; now <= ms; now += step) {
        for (const k of keys) if (k.at >= now && k.at < now + step) { turtle.key(scene, k.key); turtle.key(scene, k.key, true); }
        turtle.tick(scene, step);
        while (scene.queue.length) {
          const { f, args } = scene.queue.shift();
          m.spawn(f, args);
          let r;
          do { r = m.advance(r && r.state === "input" ? null : undefined); } while (r.state !== "done" && r.state !== "error");
          if (r.state === "error") return { error: r.error };
        }
      }
      return { error: null };
    },
  };
  globalThis.Py.turtle = turtle;
})();
