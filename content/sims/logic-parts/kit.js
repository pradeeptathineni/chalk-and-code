// logic-parts/kit.js - The frame every view of this simulation shares.
//
// A view is one part of a computer drawn so it can be worked by hand: a multiplexer, a register, the bus.
// Each view file calls Parts.add(name, view) with:
//   title, hint      words above the drawing
//   H                height of its drawing, in drawing units (the width is always W)
//   readouts         { key: "Label" } for the lines under the drawing
//   controls         [{ name, items: [{ label(), on(), pressed?(), show?(), key? }] }] one row of buttons per group
//   start()          puts the view back to its starting state
//   draw(d)          draws it with the helpers below
//   tell()           { key: text } for the readouts
//   goal             { say(), met() } one thing to try. It stays marked done once met
// The page address picks the view: ?mode=mux. A lesson opens one view, so the view buttons show only without it.
// Nothing needs dragging: every change is a button, and the same change can be made by tapping the drawing or a key.

// Drawing width in units. One upright layout serves every screen: a lesson page gives the simulation
// a narrow column even on a desktop, so the drawing is made for that width and never grows past 620 pixels.
const W = 540;
const WIDEST = 620;

const Parts = {
  views: {},
  names: [],
  add(name, view) {
    this.views[name] = view;
    this.names.push(name);
  },
  // Starts the page once every view file has loaded
  open() {
    const $ = (id) => document.getElementById(id);
    let view, readouts, p, stage;
    let controls = [];
    let hits = [];
    let reached = false;

    // Brings the buttons and the readouts in line with the view's state
    const refresh = () => {
      for (const { spec, el } of controls) {
        el.textContent = spec.label();
        if (spec.pressed) el.setAttribute("aria-pressed", spec.pressed() ? "true" : "false");
        el.style.display = spec.show && !spec.show() ? "none" : "";
      }
      reached ||= view.goal.met();
      $("goal").textContent = `${reached ? "Done" : "Try this"}: ${view.goal.say()}`;
      const told = view.tell();
      for (const key of Object.keys(told)) readouts.set(key, told[key]);
    };
    const act = (fn) => {
      fn();
      refresh();
    };
    const fit = () => {
      // bright keeps words readable in its own frame, so its copy of the kit has no keepWords
      if (SimKit.keepWords && !p.wordsFloor) SimKit.keepWords(p);
      const w = Math.min(stage.clientWidth || WIDEST, WIDEST);
      p.resizeCanvas(w, Math.round((w * view.H) / W));
    };
    const setView = (name) => {
      view = this.views[name] || this.views[this.names[0]];
      $("title").textContent = view.title;
      $("hint").innerHTML = view.hint;
      $("readouts").textContent = "";
      readouts = SimKit.readouts($("readouts"), view.readouts);
      $("controls").textContent = "";
      controls = [];
      for (const group of view.controls) {
        const row = document.createElement("div");
        row.className = "buttons";
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", group.name);
        $("controls").append(row);
        for (const spec of group.items) controls.push({ spec, el: SimKit.button(row, { label: "", onClick: () => act(spec.on) }) });
      }
      view.start();
      reached = false;
      if (p) fit();
      refresh();
    };

    new p5((sketch) => {
      p = sketch;
      window.addEventListener("chalk-theme-change", () => p.redraw());

      // The helpers a view draws with. Places are in drawing units, and x, y name the middle of a shape.
      const d = {
        p,
        // Words. A patch of board goes behind them when asked, so a wire never runs through a name
        words(text, x, y, size = 20, color = Chalk.chalk, align = "center", patch = false) {
          p.noStroke();
          p.textSize(size);
          p.textAlign(align === "left" ? p.LEFT : align === "right" ? p.RIGHT : p.CENTER, p.CENTER);
          if (patch) {
            const wide = p.textWidth(text);
            p.fill(Chalk.board);
            p.rect((align === "left" ? x : align === "right" ? x - wide : x - wide / 2) - 4, y - size * 0.65, wide + 8, size * 1.3);
          }
          p.fill(color);
          p.text(text, x, y);
        },
        // A box holding one bit, lit when the bit is 1. With onTap, a tap on it does that
        cell(x, y, bit, color, w = 56, h = 48, onTap) {
          p.stroke(color);
          p.strokeWeight(3);
          p.fill(SimKit.fade(p, color, bit ? 70 : 0));
          p.rect(x - w / 2, y - h / 2, w, h, 9);
          d.words(bit, x, y + 2, h * 0.58, bit ? Chalk.chalk : Chalk.dim);
          if (onTap) d.hit(x, y, w + 10, h + 10, onTap);
        },
        // A row of bits, biggest place first, centered on x. onTap(place) flips one
        bits(x, y, value, width, color, { w = 56, h = 48, gap = 8, onTap } = {}) {
          const first = x - ((width - 1) * (w + gap)) / 2;
          for (let i = 0; i < width; i++) {
            const place = 1 << (width - 1 - i);
            d.cell(first + i * (w + gap), y, value & place ? 1 : 0, color, w, h, onTap && (() => onTap(place)));
          }
        },
        // A round lamp: solid when on
        lamp(x, y, on, color, size = 40) {
          p.stroke(color);
          p.strokeWeight(3);
          // Board, not clear, when off: a wire that runs behind a lamp must not show through its digit
          p.fill(on ? color : Chalk.board);
          p.circle(x, y, size);
          d.words(on ? 1 : 0, x, y + 1, size * 0.58, on ? Chalk.board : Chalk.dim);
        },
        // A wire through the given points, bright and thick when it carries a 1
        wire(points, on, color = Chalk.yellow) {
          p.noFill();
          p.stroke(on ? color : Chalk.dim);
          p.strokeWeight(on ? 4 : 2);
          p.beginShape();
          for (const [x, y] of points) p.vertex(x, y);
          p.endShape();
        },
        // A named part: a rounded box with its name inside
        box(x, y, w, h, name, color = Chalk.chalk, size = 20) {
          p.stroke(color);
          p.strokeWeight(3);
          p.fill(Chalk.board);
          p.rect(x - w / 2, y - h / 2, w, h, 10);
          if (name) d.words(name, x, y + 1, size, color);
        },
        // Marks a place on the drawing that can be tapped
        hit(x, y, w, h, fn) {
          hits.push({ x, y, w, h, fn });
        },
      };

      p.setup = () => {
        stage = $("stage");
        p.createCanvas(W, 400).parent(stage);
        p.textFont("Helvetica");
        p.frameRate(12);
        const wanted = new URLSearchParams(window.location.search).get("mode");
        if (wanted) $("views").style.display = "none";
        else for (const name of this.names) SimKit.button($("views"), { label: this.views[name].short, onClick: () => setView(name) });
        setView(wanted);

        // One pointer listener covers mouse, touch and pen
        stage.addEventListener("pointerdown", (e) => {
          const r = stage.querySelector("canvas").getBoundingClientRect();
          const x = ((e.clientX - r.left) * W) / r.width;
          const y = ((e.clientY - r.top) * W) / r.width;
          const hit = hits.findLast((h) => Math.abs(x - h.x) <= h.w / 2 && Math.abs(y - h.y) <= h.h / 2);
          if (hit) act(hit.fn);
        });
        document.addEventListener("keydown", (e) => {
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          const found = controls.find(({ spec }) => spec.key === e.key.toLowerCase() && !(spec.show && !spec.show()));
          if (found) act(found.spec.on);
        });
      };
      p.windowResized = fit;
      p.draw = () => {
        p.background(Chalk.board);
        hits = [];
        p.push();
        p.scale(p.width / W);
        view.draw(d);
        p.pop();
      };
    });
  },
};
