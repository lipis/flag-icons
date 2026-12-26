// A globe on a canvas. Countries can show their flag, be marked, be pointed at
// and be flown to. It knows nothing about the rules of the game.

const RAD = Math.PI / 180;
const FLAG_WIDTH = 240;
const FLAG_HEIGHT = 180;
const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const COLORS = [
  "ocean-1",
  "ocean-2",
  "land",
  "land-dim",
  "land-other",
  "coast",
  "grid",
  "halo",
  "shade",
  "known",
  "target",
  "right",
  "wrong",
  "label",
  "label-edge",
];

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

// The same colour, fully transparent
const fade = (color) =>
  color.replace(/^rgba?\(([^,]+,[^,]+,[^,)]+).*/, "rgba($1, 0)");

const toVector = (lon, lat) => {
  const c = Math.cos(lat * RAD);
  return [
    c * Math.cos(lon * RAD),
    c * Math.sin(lon * RAD),
    Math.sin(lat * RAD),
  ];
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Turns the TopoJSON arcs into points on a sphere
function readArcs({ arcs, transform: { scale, translate } }) {
  return arcs.map((arc) => {
    const points = [];
    let x = 0;
    let y = 0;
    let last;
    for (const [dx, dy] of arc) {
      x += dx;
      y += dy;
      const lon = x * scale[0] + translate[0];
      const lat = y * scale[1] + translate[1];
      if (last) {
        // Long straight edges have to bend with the globe
        const across = ((lon - last[0] + 540) % 360) - 180;
        const up = lat - last[1];
        const width = Math.abs(across) * Math.cos(lat * RAD);
        const steps = Math.ceil(Math.max(width, Math.abs(up)) / 2);
        for (let i = 1; i < steps; i++) {
          const t = i / steps;
          points.push(toVector(last[0] + across * t, last[1] + up * t));
        }
      }
      points.push(toVector(lon, lat));
      last = [lon, lat];
    }
    return points;
  });
}

export function readWorld(world) {
  const arcs = readArcs(world);
  const owners = new Map();

  const places = world.objects.world.geometries.map((geometry) => {
    const { near = 0, at, view, size = 0, name } = geometry.properties;
    const place = {
      id: geometry.id,
      name,
      near,
      at: at && toVector(...at),
      view,
      size: size * RAD,
      neighbours: new Set(),
      shown: 0,
    };
    place.polygons = geometry.arcs.map((rings) => {
      const lines = rings.map((ring) => {
        const points = [];
        for (const index of ring) {
          const own = index < 0 ? ~index : index;
          const arc = index < 0 ? arcs[own].toReversed() : arcs[own];
          points.push(...arc.slice(points.length ? 1 : 0));
          const others = owners.get(own) ?? [];
          for (const other of others) {
            if (!other.id || !place.id || other === place) continue;
            other.neighbours.add(place.id);
            place.neighbours.add(other.id);
          }
          owners.set(own, [...others, place]);
        }
        return points;
      });
      const sum = lines[0].reduce(
        (total, point) => total.map((value, i) => value + point[i]),
        [0, 0, 0],
      );
      const middle = sum.map((value) => value / Math.hypot(...sum));
      const reach = Math.min(...lines[0].map((point) => dot(middle, point)));
      return {
        middle,
        radius: Math.acos(clamp(reach, -1, 1)),
        rings: lines.map((line) => new Float32Array(line.flat())),
      };
    });
    return place;
  });
  return places;
}

// Projects points on the sphere for a viewer above (lon, lat)
class Projection {
  constructor({ lon, lat, zoom, x, y }) {
    const [sinLon, cosLon] = [Math.sin(lon * RAD), Math.cos(lon * RAD)];
    const [sinLat, cosLat] = [Math.sin(lat * RAD), Math.cos(lat * RAD)];
    this.east = [-sinLon, cosLon, 0];
    this.north = [-sinLat * cosLon, -sinLat * sinLon, cosLat];
    this.out = [cosLat * cosLon, cosLat * sinLon, sinLat];
    Object.assign(this, { zoom, x, y });
  }

  point(vector) {
    return {
      x: this.x + dot(vector, this.east) * this.zoom,
      y: this.y - dot(vector, this.north) * this.zoom,
      front: dot(vector, this.out),
    };
  }

  // Adds a ring to a path. Points on the far side move to the edge, so a
  // country that is half hidden still has a closed shape.
  trace(path, ring, box) {
    const [e0, e1] = this.east;
    const [n0, n1, n2] = this.north;
    const [o0, o1, o2] = this.out;
    let lastX;
    let lastY;
    for (let i = 0; i < ring.length; i += 3) {
      const [a, b, c] = [ring[i], ring[i + 1], ring[i + 2]];
      let x = a * e0 + b * e1;
      let y = a * n0 + b * n1 + c * n2;
      if (a * o0 + b * o1 + c * o2 < 0) {
        const length = Math.hypot(x, y) || 1;
        x /= length;
        y /= length;
      }
      x = this.x + x * this.zoom;
      y = this.y - y * this.zoom;
      if (box) {
        if (x < box[0]) box[0] = x;
        if (y < box[1]) box[1] = y;
        if (x > box[2]) box[2] = x;
        if (y > box[3]) box[3] = y;
      }
      if (!i) path.moveTo(x, y);
      else if (Math.abs(x - lastX) + Math.abs(y - lastY) > 0.7) {
        path.lineTo(x, y);
      } else continue;
      lastX = x;
      lastY = y;
    }
    path.closePath();
  }
}

// Draws one country on its own, filling the canvas
export function drawShape(canvas, place, color) {
  const size = canvas.clientWidth || 200;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.height = size * ratio;
  const [lon, lat, radius] = place.view;
  const boxOf = (zoom, x, y) => {
    const projection = new Projection({ lon, lat, zoom, x, y });
    const path = new Path2D();
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const { rings } of place.polygons.slice(0, place.near)) {
      for (const ring of rings) projection.trace(path, ring, box);
    }
    return { path, box };
  };
  const rough = size / 2 / Math.sin(radius * RAD);
  const { box } = boxOf(rough, 0, 0);
  const scale = (size * 0.94) / Math.max(box[2] - box[0], box[3] - box[1]);
  const { path } = boxOf(
    rough * scale,
    size / 2 - ((box[0] + box[2]) / 2) * scale,
    size / 2 - ((box[1] + box[3]) / 2) * scale,
  );
  const context = canvas.getContext("2d");
  context.scale(ratio, ratio);
  context.fillStyle = color;
  context.fill(path, "evenodd");
}

export class Globe {
  // Called with the country's code, or null and the name for other land
  onPick = () => {};
  onTouch = () => {};

  #canvas;
  #context;
  #places;
  #byId = new Map();
  #flagUrl;
  #flags = new Map();
  #queue = [];
  #loading = 0;
  #colors = {};
  #grid = [];

  #size = { width: 0, height: 0, ratio: 1 };
  #inset = { top: 0, right: 0, bottom: 0, left: 0 };
  #camera = { lon: 0, lat: 0, zoom: 0, x: 0, y: 0 };
  #view = [0, 20, 90];
  #flight = null;
  #drift = null;
  #spinning = false;
  #idle = false; // nothing moves but the spin
  #frame = 0;
  #time = 0;
  #pointers = new Map();
  #hover = null;

  // What to show: opacity of each flag, countries that are partly known, the
  // area in focus, marks (target, right or wrong), names (none, "all" or a set)
  // and a capital
  #scene = {
    flags: new Map(),
    known: new Set(),
    focus: null,
    marks: new Map(),
    names: null,
    capital: null,
    pick: false,
  };

  constructor(canvas, places, { flagUrl, nameOf }) {
    this.#canvas = canvas;
    this.#context = canvas.getContext("2d");
    this.#places = places;
    this.#flagUrl = flagUrl;
    for (const place of places) {
      if (!place.id) continue;
      place.name = nameOf(place.id);
      this.#byId.set(place.id, place);
    }
    for (let lon = -180; lon < 180; lon += 20) {
      this.#grid.push(line((t) => toVector(lon, -80 + t * 160)));
    }
    for (let lat = -80; lat <= 80; lat += 20) {
      this.#grid.push(line((t) => toVector(-180 + t * 360, lat)));
    }
    this.#listen();
    this.readColors();
    new ResizeObserver(() => this.#resize()).observe(canvas);
    this.#resize();
  }

  // Colours come from the page, so they follow the theme
  readColors() {
    const probe = document.createElement("i");
    this.#canvas.parentElement.append(probe);
    for (const name of COLORS) {
      probe.style.color = `var(--globe-${name})`;
      this.#colors[name] = getComputedStyle(probe).color;
    }
    probe.remove();
    this.draw();
  }

  show(scene) {
    Object.assign(this.#scene, scene);
    this.#canvas.classList.toggle("picking", this.#scene.pick);
    this.draw();
  }

  // Keeps the globe in the middle of the space the page leaves free
  setInset(inset) {
    const same = Object.keys(inset).every(
      (side) => Math.abs(inset[side] - this.#inset[side]) < 1,
    );
    if (same) return;
    Object.assign(this.#inset, inset);
    if (this.#flight) this.#flight.to = this.#fit(this.#view);
    else this.fly(this.#view, 450);
  }

  // view is longitude, latitude and radius in degrees
  fly(view, duration = 900) {
    this.#view = view;
    this.#drift = null;
    const to = this.#fit(view);
    if (!this.#camera.zoom || !duration || calm.matches) {
      this.#camera = to;
      this.#flight = null;
      return this.draw();
    }
    const from = { ...this.#camera };
    const [a, b] = [toVector(from.lon, from.lat), toVector(to.lon, to.lat)];
    const distance = Math.acos(clamp(dot(a, b), -1, 1));
    this.#flight = { from, to, a, b, distance, duration, start: 0 };
    this.draw();
  }

  spin(on) {
    this.#spinning = on;
    if (on) this.draw();
  }

  zoomBy(factor) {
    const [lon, lat] = [this.#camera.lon, this.#camera.lat];
    const zoom = this.#limit(this.#camera.zoom * factor);
    const radius =
      Math.asin(clamp((this.#half() * 0.92) / zoom, 0, 1)) / RAD || 90;
    this.fly([lon, lat, radius], 250);
  }

  place(id) {
    return this.#byId.get(id);
  }

  // Asks for a frame
  draw() {
    this.#frame ||= requestAnimationFrame((time) => {
      this.#frame = 0;
      // A slow spin looks the same with half the frames, and saves battery
      if (this.#idle && time - this.#time < 25) this.draw();
      else this.#render(time);
    });
  }

  #half() {
    const { width, height } = this.#size;
    const { top, right, bottom, left } = this.#inset;
    return Math.max(
      60,
      Math.min(width - left - right, height - top - bottom) / 2,
    );
  }

  #fit([lon, lat, radius]) {
    const { width, height } = this.#size;
    const { top, right, bottom, left } = this.#inset;
    return {
      lon,
      lat,
      zoom: (this.#half() * 0.92) / Math.sin(Math.min(radius, 90) * RAD),
      x: (left + width - right) / 2,
      y: (top + height - bottom) / 2,
    };
  }

  #limit(zoom) {
    const half = this.#half() * 0.92;
    return clamp(zoom, half, half / Math.sin(1.5 * RAD));
  }

  #resize() {
    const { clientWidth: width, clientHeight: height } = this.#canvas;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    this.#size = { width, height, ratio };
    this.#canvas.width = width * ratio;
    this.#canvas.height = height * ratio;
    this.#camera = this.#fit(this.#view);
    this.#flight = null;
    // Draw now, because resizing cleared the canvas
    this.#render(performance.now());
  }

  #move(time) {
    const elapsed = Math.min(50, time - this.#time);
    this.#time = time;
    this.#idle = false;
    const camera = this.#camera;
    if (this.#flight) {
      const flight = this.#flight;
      flight.start ||= time;
      const progress = clamp((time - flight.start) / flight.duration, 0, 1);
      const t = ease(progress);
      const { from, to, a, b, distance } = flight;
      const [p, q] =
        distance > 0.001
          ? [Math.sin((1 - t) * distance), Math.sin(t * distance)]
          : [1 - t, t];
      const [x, y, z] = a.map((value, i) => value * p + b[i] * q);
      camera.lon = Math.atan2(y, x) / RAD;
      camera.lat = Math.atan2(z, Math.hypot(x, y)) / RAD;
      // Rise a little on long trips, to see where it is going
      const rise = 1 - Math.min(0.55, distance * 0.6) * Math.sin(Math.PI * t);
      const zoom = from.zoom ** (1 - t) * to.zoom ** t * rise;
      camera.zoom = Math.max(
        zoom,
        Math.min(from.zoom, to.zoom, this.#limit(0)),
      );
      camera.x = from.x + (to.x - from.x) * t;
      camera.y = from.y + (to.y - from.y) * t;
      if (progress === 1) {
        this.#camera = to;
        this.#flight = null;
      }
      return true;
    }
    if (this.#drift) {
      const slow = Math.exp(-elapsed / 260);
      this.#drift.lon *= slow;
      this.#drift.lat *= slow;
      camera.lon += this.#drift.lon * elapsed;
      camera.lat = clamp(camera.lat + this.#drift.lat * elapsed, -85, 85);
      if (Math.hypot(this.#drift.lon, this.#drift.lat) * camera.zoom < 0.4) {
        this.#drift = null;
      }
      return true;
    }
    if (this.#spinning && !this.#pointers.size && !calm.matches) {
      camera.lon += elapsed * 0.004;
      this.#idle = true;
      return true;
    }
    return false;
  }

  #render(time) {
    let busy = this.#move(time);
    const context = this.#context;
    const colors = this.#colors;
    const { width, height, ratio } = this.#size;
    if (!width) return;
    const { x, y, zoom } = this.#camera;
    const projection = new Projection(this.#camera);
    const scene = this.#scene;

    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.lineJoin = "round";

    // The ball itself
    const glow = context.createRadialGradient(x, y, zoom, x, y, zoom * 1.12);
    glow.addColorStop(0, colors.halo);
    glow.addColorStop(1, fade(colors.halo));
    this.#disc(x, y, zoom * 1.12, glow);
    const water = context.createRadialGradient(
      x - zoom * 0.35,
      y - zoom * 0.4,
      zoom * 0.1,
      x,
      y,
      zoom,
    );
    water.addColorStop(0, colors["ocean-1"]);
    water.addColorStop(1, colors["ocean-2"]);
    this.#disc(x, y, zoom, water);
    this.#drawGrid(projection);

    // Land
    const step = calm.matches ? 1 : 0.14;
    const marked = [];
    for (const place of this.#places) {
      const target = scene.flags.get(place.id) ?? 0;
      if (Math.abs(target - place.shown) > 0.01) {
        place.shown += (target - place.shown) * step;
        busy = true;
      } else place.shown = target;

      if (!this.#outline(place, projection)) continue;
      const mark = scene.marks.get(place.id);
      context.fillStyle = colors[mark] ?? this.#land(place);
      context.fill(place.path, "evenodd");
      if (place.shown && mark !== "wrong") this.#fillFlag(place);
      if (place === this.#hover && scene.pick) {
        context.fillStyle = colors.target;
        context.globalAlpha = 0.35;
        context.fill(place.path, "evenodd");
        context.globalAlpha = 1;
      }
      context.lineWidth = 0.8;
      context.strokeStyle = colors.coast;
      context.stroke(place.path);
      if (mark) marked.push([place, mark]);
    }

    // Light and shadow, so it looks round
    const shade = context.createRadialGradient(
      x - zoom * 0.25,
      y - zoom * 0.3,
      zoom * 0.55,
      x,
      y,
      zoom,
    );
    shade.addColorStop(0, fade(colors.shade));
    shade.addColorStop(1, colors.shade);
    context.globalAlpha = clamp(1.6 - (zoom / this.#half()) * 0.35, 0, 1);
    this.#disc(x, y, zoom, shade);
    context.globalAlpha = 1;

    for (const [place, mark] of marked) {
      context.lineWidth = 2.5;
      context.strokeStyle = colors[mark];
      context.stroke(place.path);
    }
    this.#drawMarkers();
    this.#drawNames(projection);
    if (this.#canvas.matches(":focus-visible")) this.#drawCross();
    if (busy) this.draw();
  }

  #land({ id }) {
    const { known, focus } = this.#scene;
    if (!id) return this.#colors["land-other"];
    if (known.has(id)) return this.#colors.known;
    return this.#colors[focus && !focus.has(id) ? "land-dim" : "land"];
  }

  #disc(x, y, radius, fill) {
    const context = this.#context;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = fill;
    context.fill();
  }

  #drawGrid(projection) {
    const context = this.#context;
    context.beginPath();
    for (const points of this.#grid) {
      let drawing = false;
      for (const point of points) {
        const { x, y, front } = projection.point(point);
        if (front > 0 && drawing) context.lineTo(x, y);
        else if (front > 0) context.moveTo(x, y);
        drawing = front > 0;
      }
    }
    context.lineWidth = 1;
    context.strokeStyle = this.#colors.grid;
    context.stroke();
  }

  // Works out where a place is on the screen. Returns false if it isn't.
  #outline(place, projection) {
    const { width, height } = this.#size;
    const { zoom } = projection;
    const path = new Path2D();
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    let visible = false;
    place.polygons.forEach(({ middle, radius, rings }, i) => {
      const { x, y, front } = projection.point(middle);
      if (front < -Math.sin(radius)) return;
      const reach = Math.sin(Math.min(radius, 90 * RAD)) * zoom + 2;
      if (x + reach < 0 || x - reach > width) return;
      if (y + reach < 0 || y - reach > height) return;
      visible = true;
      const own = i < place.near ? box : null;
      for (const ring of rings) projection.trace(path, ring, own);
    });
    place.path = visible ? path : null;
    place.box = box;
    place.marker = null;
    if (place.at) {
      const { x, y, front } = projection.point(place.at);
      const radius = clamp(zoom * 0.011, 2.5, 9);
      const inside = x > -20 && y > -20 && x < width + 20 && y < height + 20;
      place.spot = front > 0.08 && inside ? { x, y } : null;
      if (place.spot && place.size * zoom < radius * 1.1) {
        place.marker = { x, y, radius };
      }
    }
    return visible;
  }

  #fillFlag(place) {
    const pattern = this.#flag(place.id);
    if (!pattern) return;
    const context = this.#context;
    const [left, top, right, bottom] = place.box;
    if (!(right > left)) return;
    let scaleX = (right - left) / FLAG_WIDTH;
    let scaleY = (bottom - top) / FLAG_HEIGHT;
    // Fill the country, but don't squash the flag too much
    scaleX = Math.max(scaleX, scaleY / 1.7);
    scaleY = Math.max(scaleY, scaleX / 1.7);
    pattern.setTransform(
      new DOMMatrix([
        scaleX,
        0,
        0,
        scaleY,
        (left + right - FLAG_WIDTH * scaleX) / 2,
        (top + bottom - FLAG_HEIGHT * scaleY) / 2,
      ]),
    );
    context.globalAlpha = place.shown;
    context.fillStyle = pattern;
    context.fill(place.path, "evenodd");
    context.globalAlpha = 1;
  }

  // Countries that are too small to see get a round marker
  #drawMarkers() {
    const context = this.#context;
    const colors = this.#colors;
    const { marks, pick } = this.#scene;
    for (const place of this.#places) {
      if (!place.path || !place.marker) continue;
      const mark = marks.get(place.id);
      const { x, y } = place.marker;
      const radius = place.marker.radius * (mark ? 1.35 : 1);
      const hovered = pick && place === this.#hover;
      this.#disc(
        x,
        y,
        radius,
        colors[mark] ?? (hovered ? colors.target : this.#land(place)),
      );
      const pattern = place.shown && mark !== "wrong" && this.#flag(place.id);
      if (pattern) {
        const scale = (radius * 2) / FLAG_HEIGHT;
        pattern.setTransform(
          new DOMMatrix([
            scale,
            0,
            0,
            scale,
            x - (FLAG_WIDTH * scale) / 2,
            y - radius,
          ]),
        );
        context.globalAlpha = place.shown;
        this.#disc(x, y, radius, pattern);
        context.globalAlpha = 1;
      }
      context.lineWidth = mark ? 2.5 : radius > 5 ? 1.5 : 0.8;
      context.strokeStyle = mark ? colors[mark] : colors.coast;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.stroke();
    }
  }

  #drawNames(projection) {
    const { names, marks, capital } = this.#scene;
    const around = ({ x, y, radius }) => [
      x - radius,
      y - radius,
      x + radius,
      y + radius,
    ];
    const taken = this.#places
      .filter((place) => place.path && place.marker?.radius > 5)
      .map((place) => around(place.marker));
    const free = (box) =>
      taken.every(
        (other) =>
          box[2] < other[0] ||
          box[0] > other[2] ||
          box[3] < other[1] ||
          box[1] > other[3],
      );

    const star = capital && this.#byId.get(capital.id);
    if (star?.path) {
      const { x, y, front } = projection.point(toVector(...capital.at));
      if (front > 0.05) {
        this.#star(x, y, 7);
        this.#text(capital.name, x + 11, y, 13, "left");
        const width = this.#context.measureText(capital.name).width;
        taken.push([x - 8, y - 9, x + 13 + width, y + 9]);
      }
    }

    // From far away names would cover the flags, so only the one that is
    // pointed at is there
    const close = projection.zoom > this.#half() * 2.2;
    const hovered = names === "all" ? this.#hover : null;
    const wanted = this.#places
      .filter(
        (place) =>
          place.id &&
          place.path &&
          place.spot &&
          (place === hovered ||
            (names === "all"
              ? close || marks.has(place.id)
              : names?.has(place.id))),
      )
      .sort(
        (a, b) =>
          (b === hovered) - (a === hovered) ||
          marks.has(b.id) - marks.has(a.id) ||
          b.size - a.size,
      );
    const marked = this.#places.filter((place) => marks.has(place.id));
    for (const place of wanted) {
      // Some names have to be there, the others only if there is room
      const must = marks.has(place.id) || place === hovered;
      const asked = must || names !== "all";
      const size = marks.has(place.id) ? 15 : 12;
      this.#context.font = `650 ${size}px ${FONT}`;
      const width = this.#context.measureText(place.name).width;
      const room = place.size * 2 * projection.zoom;
      if (!asked && !place.marker && width > room * 1.3) continue;
      if (!asked && place.marker && place.marker.radius < 8) continue;
      const { x, y } = place.spot;
      const beside = place.marker || width > room * 1.3;
      const [left, top, right, bottom] = place.marker
        ? around(place.marker)
        : place.box;
      const sides = [
        [right + 6 + width / 2, y],
        [left - 6 - width / 2, y],
      ];
      const ends = [
        [x, top - 5 - size / 2],
        [x, bottom + 6 + size / 2],
      ];
      const spots = place.marker
        ? [...sides, ...ends]
        : beside
          ? [...ends, ...sides]
          : [
              [x, y],
              [x, y - 18],
              [x, y + 18],
            ];
      const boxes = spots.map(([x, y]) => [
        x - width / 2 - 2,
        y - size / 2 - 1,
        x + width / 2 + 2,
        y + size / 2 + 1,
      ]);
      // A name belongs on its country or on the sea. On other land it would
      // seem to name what is under it, unless it is next to a marker.
      const flaws = boxes.map((box, i) => {
        if (!free(box)) return 3;
        if (!i && !beside) return 0;
        if (!this.#covers(box, this.#places, place)) return 0;
        return this.#covers(box, marked, place) ? 2 : 1;
      });
      const least = Math.min(...flaws);
      if (!must && least > (place.marker ? 1 : 0)) continue;
      const index = flaws.indexOf(least);
      taken.push(boxes[index]);
      this.#text(place.name, ...spots[index], size, "center");
    }
  }

  // Checks if the name of a place would be on one of these other places here.
  // It may touch them with a corner.
  #covers([left, top, right, bottom], places, own) {
    const { ratio } = this.#size;
    let hits = 0;
    for (const part of [0, 0.25, 0.5, 0.75, 1]) {
      const x = left + (right - left) * part;
      for (const y of [top, bottom]) {
        hits += places.some(
          (place) =>
            place !== own &&
            place.path &&
            this.#context.isPointInPath(
              place.path,
              x * ratio,
              y * ratio,
              "evenodd",
            ),
        );
        if (hits > 1) return true;
      }
    }
    return false;
  }

  #text(text, x, y, size, align) {
    const context = this.#context;
    context.font = `650 ${size}px ${FONT}`;
    context.textAlign = align;
    context.textBaseline = "middle";
    context.lineWidth = 3.5;
    context.strokeStyle = this.#colors["label-edge"];
    context.strokeText(text, x, y);
    context.fillStyle = this.#colors.label;
    context.fillText(text, x, y);
  }

  #star(x, y, radius) {
    const context = this.#context;
    context.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const length = i % 2 ? radius * 0.45 : radius;
      context.lineTo(
        x + Math.cos(angle) * length,
        y + Math.sin(angle) * length,
      );
    }
    context.closePath();
    context.lineWidth = 3.5;
    context.strokeStyle = this.#colors["label-edge"];
    context.stroke();
    context.fillStyle = this.#colors.label;
    context.fill();
  }

  #drawCross() {
    const context = this.#context;
    const { x, y } = this.#camera;
    context.beginPath();
    context.arc(x, y, 9, 0, Math.PI * 2);
    context.moveTo(x - 16, y);
    context.lineTo(x + 16, y);
    context.moveTo(x, y - 16);
    context.lineTo(x, y + 16);
    context.lineWidth = 2;
    context.strokeStyle = this.#colors.label;
    context.stroke();
  }

  // Returns the flag as a pattern, or nothing while it loads
  #flag(id) {
    if (!this.#flags.has(id)) {
      this.#flags.set(id, null);
      this.#queue.push(id);
      this.#loadNext();
    }
    return this.#flags.get(id);
  }

  async #loadNext() {
    if (this.#loading >= 6 || !this.#queue.length) return;
    const id = this.#queue.shift();
    this.#loading++;
    let url;
    try {
      const response = await fetch(this.#flagUrl(id));
      if (!response.ok) throw new Error(response.status);
      // Some browsers only draw an SVG on a canvas if it has a size
      const svg = (await response.text()).replace(
        "<svg",
        `<svg width="${FLAG_WIDTH}" height="${FLAG_HEIGHT}"`,
      );
      url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = FLAG_WIDTH;
      canvas.height = FLAG_HEIGHT;
      canvas.getContext("2d").drawImage(image, 0, 0, FLAG_WIDTH, FLAG_HEIGHT);
      this.#flags.set(id, this.#context.createPattern(canvas, "repeat"));
      this.#byId.get(id).shown = 0; // fade in
      this.draw();
    } catch {
      // Try again the next time the country is drawn after a while
      setTimeout(() => this.#flags.delete(id), 5000);
    } finally {
      if (url) URL.revokeObjectURL(url);
      this.#loading--;
      this.#loadNext();
    }
    this.#loadNext();
  }

  // The place at a point of the canvas
  #at(x, y, slop) {
    let best = null;
    let nearest = Infinity;
    for (const place of this.#places) {
      if (!place.path || !place.marker) continue;
      const distance = Math.hypot(place.marker.x - x, place.marker.y - y);
      if (distance < place.marker.radius + slop && distance < nearest) {
        best = place;
        nearest = distance;
      }
    }
    if (best) return best;
    const { ratio } = this.#size;
    return this.#places.find(
      ({ path }) =>
        path &&
        this.#context.isPointInPath(path, x * ratio, y * ratio, "evenodd"),
    );
  }

  #choose(x, y, slop) {
    const place = this.#at(x, y, slop);
    if (place) this.onPick(place.id ?? null, place.name);
  }

  #turn(dx, dy) {
    const camera = this.#camera;
    const across = Math.max(0.25, Math.cos(camera.lat * RAD));
    const lon = -dx / camera.zoom / RAD / across;
    const lat = dy / camera.zoom / RAD;
    camera.lon += lon;
    camera.lat = clamp(camera.lat + lat, -85, 85);
    return { lon, lat };
  }

  // Zooms while the point under the cursor stays where it is
  #zoomAt(factor, x, y) {
    const camera = this.#camera;
    const before = camera.zoom;
    camera.zoom = this.#limit(before * factor);
    const change = 1 - camera.zoom / before;
    this.#turn((x - camera.x) * change, (y - camera.y) * change);
    this.#flight = null;
    this.draw();
  }

  #listen() {
    const canvas = this.#canvas;
    const pointers = this.#pointers;
    let travelled = 0;
    let moves = [];

    canvas.addEventListener("pointerdown", (event) => {
      if (event.button) return;
      canvas.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, { x: event.offsetX, y: event.offsetY });
      if (pointers.size === 1) travelled = 0;
      moves = [];
      this.#flight = null;
      this.#drift = null;
      this.onTouch();
    });

    canvas.addEventListener("pointermove", (event) => {
      const { offsetX: x, offsetY: y } = event;
      const last = pointers.get(event.pointerId);
      if (!last) {
        const hover = this.#at(x, y, 4) ?? null;
        if (hover !== this.#hover) {
          this.#hover = hover;
          canvas.classList.toggle("over", Boolean(hover?.id));
          this.draw();
        }
        return;
      }
      const [dx, dy] = [x - last.x, y - last.y];
      travelled += Math.hypot(dx, dy);
      if (pointers.size === 2) {
        const [other] = [...pointers].filter(([id]) => id !== event.pointerId);
        const gap = (point) =>
          Math.hypot(point.x - other[1].x, point.y - other[1].y);
        this.#zoomAt(
          gap({ x, y }) / Math.max(1, gap(last)),
          (x + other[1].x) / 2,
          (y + other[1].y) / 2,
        );
        this.#turn(dx / 2, dy / 2);
      } else if (travelled > 5) {
        moves.push({ ...this.#turn(dx, dy), time: event.timeStamp });
        canvas.classList.add("dragging");
      }
      last.x = x;
      last.y = y;
      this.draw();
    });

    const release = (event) => {
      if (!pointers.delete(event.pointerId)) return;
      canvas.classList.remove("dragging");
      if (pointers.size) return;
      if (event.type === "pointerup" && travelled <= 5) {
        const slop = event.pointerType === "mouse" ? 4 : 12;
        return this.#choose(event.offsetX, event.offsetY, slop);
      }
      // Keep turning after a flick
      const recent = moves.filter(({ time }) => event.timeStamp - time < 90);
      if (recent.length > 1 && !calm.matches) {
        const time = Math.max(16, event.timeStamp - recent[0].time);
        const speed = (key) =>
          recent.reduce((sum, move) => sum + move[key], 0) / time;
        this.#drift = { lon: speed("lon"), lat: speed("lat") };
      }
      this.draw();
    };
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);
    canvas.addEventListener("pointerleave", () => {
      this.#hover = null;
      this.draw();
    });

    canvas.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        this.onTouch();
        const speed = event.ctrlKey ? 0.01 : 0.0015;
        const amount = event.deltaMode ? event.deltaY * 30 : event.deltaY;
        this.#zoomAt(
          Math.exp(-clamp(amount, -240, 240) * speed),
          event.offsetX,
          event.offsetY,
        );
      },
      { passive: false },
    );

    // Arrow keys turn the globe under a cross and Enter picks what it is on
    canvas.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const step = this.#half() * 0.12;
      const turns = {
        ArrowLeft: [step, 0],
        ArrowRight: [-step, 0],
        ArrowUp: [0, step],
        ArrowDown: [0, -step],
      };
      if (turns[event.key]) this.#turn(...turns[event.key]);
      else if (event.key === "+" || event.key === "=") this.zoomBy(1.4);
      else if (event.key === "-") this.zoomBy(1 / 1.4);
      else if (event.key === "Enter" || event.key === " ") {
        this.#choose(this.#camera.x, this.#camera.y, 6);
      } else return;
      event.preventDefault();
      event.stopPropagation();
      this.onTouch();
      this.draw();
    });
    canvas.addEventListener("focus", () => this.draw());
    canvas.addEventListener("blur", () => this.draw());
  }
}

function line(at) {
  return Array.from({ length: 73 }, (_, i) => at(i / 72));
}
