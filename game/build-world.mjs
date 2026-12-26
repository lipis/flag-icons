// Builds world.json, the map the globe draws, from Natural Earth (public
// domain). Run it from this folder only when the map itself has to change:
//
//   npm install --no-save world-atlas@2 topojson-client@3 topojson-server@3 topojson-simplify@3
//   node build-world.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { feature, merge, quantize } from "topojson-client";
import { topology as toTopology } from "topojson-server";
import {
  presimplify,
  sphericalRingArea,
  sphericalTriangleArea,
} from "topojson-simplify";
import { COUNTRIES } from "./countries.js";

const RAD = Math.PI / 180;
const DETAIL = 5e-7; // smallest triangle to keep in a big country, in steradians
const SMALLEST_ISLAND = 1.5e-6; // for countries that have bigger land to show

const load = (name) =>
  JSON.parse(readFileSync(createRequire(import.meta.url).resolve(name)));
// Natural Earth uses the numeric country codes
// prettier-ignore
const NUMERIC = "af004 al008 dz012 ad020 ao024 ag028 az031 ar032 au036 at040 bs044 bh048 bd050 am051 bb052 be056 bt064 bo068 ba070 bw072 br076 bz084 sb090 bn096 bg100 mm104 bi108 by112 kh116 cm120 ca124 cv132 cf140 lk144 td148 cl152 cn156 tw158 co170 km174 cg178 cd180 cr188 hr191 cu192 cy196 cz203 bj204 dk208 dm212 do214 ec218 sv222 gq226 et231 er232 ee233 fj242 fi246 fr250 dj262 ga266 ge268 gm270 ps275 de276 gh288 ki296 gr300 gd308 gt320 gn324 gy328 ht332 va336 hn340 hu348 is352 in356 id360 ir364 iq368 ie372 il376 it380 ci384 jm388 jp392 kz398 jo400 ke404 kp408 kr410 kw414 kg417 la418 lb422 ls426 lv428 lr430 ly434 li438 lt440 lu442 mg450 mw454 my458 mv462 ml466 mt470 mr478 mu480 mx484 mc492 mn496 md498 me499 ma504 mz508 om512 na516 nr520 np524 nl528 vu548 nz554 ni558 ne562 ng566 no578 fm583 mh584 pw585 pk586 pa591 pg598 py600 pe604 ph608 pl616 pt620 gw624 tl626 qa634 ro642 ru643 rw646 kn659 lc662 vc670 sm674 st678 sa682 sn686 rs688 sc690 sl694 sg702 sk703 vn704 si705 so706 za710 zw716 es724 ss728 sd729 sr740 sz748 se752 ch756 sy760 tj762 th764 tg768 to776 tt780 ae784 tn788 tr792 tm795 tv798 ug800 ua804 mk807 eg818 gb826 tz834 us840 bf854 uy858 uz860 ve862 ws882 ye887 zm894";
const iso = Object.fromEntries(
  NUMERIC.split(" ").map((entry) => [entry.slice(2), entry.slice(0, 2)]),
);

const world = load("world-atlas/countries-50m.json");
const detailed = load("world-atlas/countries-10m.json");
const all = (atlas) => feature(atlas, atlas.objects.countries).features;

const vector = ([lon, lat]) => [
  Math.cos(lat * RAD) * Math.cos(lon * RAD),
  Math.cos(lat * RAD) * Math.sin(lon * RAD),
  Math.sin(lat * RAD),
];
const lonLat = ([x, y, z]) =>
  [Math.atan2(y, x), Math.atan2(z, Math.hypot(x, y))].map(
    (value) => +(value / RAD).toFixed(2),
  );
const normal = (v) => v.map((value) => value / Math.hypot(...v));
const angle = (a, b) =>
  Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));

// The smallest circle around a set of points, near enough
function circle(everything) {
  const every = Math.ceil(everything.length / 200);
  const points = everything.filter((_, i) => i % every === 0);
  let middle = normal(
    points.reduce((sum, p) => sum.map((value, i) => value + p[i]), [0, 0, 0]),
  );
  for (let step = 0.5; step > 0.002; step *= 0.93) {
    const far = points.reduce((a, b) =>
      angle(middle, b) > angle(middle, a) ? b : a,
    );
    middle = normal(middle.map((value, i) => value + (far[i] - value) * step));
  }
  return {
    middle,
    radius: Math.max(...points.map((point) => angle(middle, point))),
  };
}

// The point of a polygon that is furthest from its edges, for its label
function inside(rings, { middle, radius }) {
  const [lon0, lat0] = lonLat(middle);
  const scale = Math.cos(lat0 * RAD);
  const flat = rings.map((ring) =>
    ring.map(([lon, lat]) => [
      (((lon - lon0 + 540) % 360) - 180) * scale,
      lat - lat0,
    ]),
  );
  const distance = (x, y) => {
    let hit = false;
    let nearest = Infinity;
    for (const ring of flat) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ax, ay] = ring[i];
        const [bx, by] = ring[j];
        if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) {
          hit = !hit;
        }
        const length = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
        const t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length;
        const k = Math.max(0, Math.min(1, t));
        nearest = Math.min(
          nearest,
          Math.hypot(ax + (bx - ax) * k - x, ay + (by - ay) * k - y),
        );
      }
    }
    return hit ? nearest : -nearest;
  };
  let best = [0, 0, distance(0, 0)];
  for (let size = radius / RAD; size > 0.01; size /= 2) {
    const [x0, y0] = best;
    for (let i = -6; i <= 6; i++) {
      for (let j = -6; j <= 6; j++) {
        const x = x0 + (i * size) / 6;
        const y = y0 + (j * size) / 6;
        const d = distance(x, y);
        if (d > best[2]) best = [x, y, d];
      }
    }
  }
  return [+(lon0 + best[0] / scale).toFixed(2), +(lat0 + best[1]).toFixed(2)];
}

// name: { id, polygons }
const places = {};
for (const { id, properties, geometry } of all(world)) {
  places[properties.name] = {
    id: properties.name === "Kosovo" ? "xk" : iso[id],
    polygons:
      geometry.type === "Polygon"
        ? [geometry.coordinates]
        : geometry.coordinates,
  };
}

// Tuvalu is too small for this scale, so it comes from the detailed map
places.Tuvalu = {
  id: "tv",
  polygons: all(detailed).find((f) => f.properties.name === "Tuvalu").geometry
    .coordinates,
};

// Moves the polygons that match out of a place and returns them
function take(name, matches) {
  const middle = (list) => (Math.min(...list) + Math.max(...list)) / 2;
  const taken = places[name].polygons.filter(([ring]) =>
    matches(middle(ring.map((p) => p[0])), middle(ring.map((p) => p[1]))),
  );
  if (!taken.length) throw new Error(`Nothing to take from ${name}`);
  places[name].polygons = places[name].polygons.filter(
    (polygon) => !taken.includes(polygon),
  );
  return taken;
}

// Adds polygons to a place and removes the border between them
function join(name, polygons) {
  const parts = toTopology({
    parts: {
      type: "GeometryCollection",
      geometries: [...places[name].polygons, ...polygons].map(
        (coordinates) => ({ type: "Polygon", coordinates }),
      ),
    },
  });
  places[name].polygons = merge(
    parts,
    parts.objects.parts.geometries,
  ).coordinates;
}

// Cuts a ring along a parallel and keeps the part on one side of it
function cut(ring, latitude, keep) {
  const result = [];
  ring.slice(1).forEach((point, i) => {
    const before = ring[i];
    if (keep(before[1]) !== keep(point[1])) {
      const t = (latitude - before[1]) / (point[1] - before[1]);
      result.push([before[0] + (point[0] - before[0]) * t, latitude]);
    }
    if (keep(point[1])) result.push(point);
  });
  return [...result, result[0]];
}

// Draw the borders most countries recognise
join("Cyprus", places["N. Cyprus"].polygons);
join("Somalia", places.Somaliland.polygons);
join(
  "Ukraine",
  take("Russia", (lon, lat) => lon > 32 && lon < 37 && lat > 44 && lat < 46.5),
);
const border = 27 + 2 / 3;
const [morocco] = places.Morocco.polygons;
places.Morocco.polygons = [[cut(morocco[0], border, (lat) => lat > border)]];
join("W. Sahara", [[cut(morocco[0], border, (lat) => lat <= border)]]);
delete places["N. Cyprus"];
delete places.Somaliland;

// Overseas regions far from home are places of their own on the globe
for (const [name, from, matches] of [
  ["French Guiana", "France", (lon, lat) => lon < -50 && lat < 8],
  ["Guadeloupe", "France", (lon, lat) => lon < -60 && lat > 15.5],
  ["Martinique", "France", (lon, lat) => lon < -60 && lat < 15.5],
  ["Réunion", "France", (lon, lat) => lon > 50 && lat < -15],
  ["Mayotte", "France", (lon, lat) => lon > 40 && lat < 0],
  ["Caribbean Netherlands", "Netherlands", (lon) => lon < -50],
  ["Svalbard", "Norway", (lon, lat) => lat > 74],
  ["Jan Mayen", "Norway", (lon, lat) => lon < 0 && lat > 70],
]) {
  places[name] = { polygons: take(from, matches) };
}

const full = toTopology(
  {
    world: {
      type: "FeatureCollection",
      features: Object.entries(places).map(([name, { id, polygons }]) => ({
        type: "Feature",
        id,
        properties: { name },
        geometry: { type: "MultiPolygon", coordinates: polygons },
      })),
    },
  },
  1e6,
);
// Small countries are seen from close by, so they keep more of their detail
const simple = presimplify(full, sphericalTriangleArea);
const detail = new Map();
for (const { arcs } of simple.objects.world.geometries) {
  const biggest = Math.max(
    ...feature(simple, { type: "MultiPolygon", arcs }).geometry.coordinates.map(
      ([ring]) => circle(ring.map(vector)).radius,
    ),
  );
  const least = DETAIL * Math.min(1, biggest / RAD / 12) ** 2;
  for (const arc of arcs.flat(2)) {
    const index = arc < 0 ? ~arc : arc;
    detail.set(index, Math.min(least, detail.get(index) ?? Infinity));
  }
}
simple.arcs = simple.arcs.map((arc, i) =>
  arc.filter((point) => point[2] >= detail.get(i)).map((p) => p.slice(0, 2)),
);
const { features } = feature(simple, simple.objects.world);

const shapes = features.map(({ id: code, geometry, properties }) => {
  let parts = geometry.coordinates
    .map((rings) => {
      const area = sphericalRingArea(rings[0], false);
      return {
        rings,
        points: rings[0].map(vector),
        area: Math.min(area, 4 * Math.PI - area),
      };
    })
    .sort((a, b) => b.area - a.area);
  if (parts[0].area > SMALLEST_ISLAND * 20) {
    parts = parts.filter((part) => part.area > SMALLEST_ISLAND);
  }

  const shape = (list, rest) => ({
    type: "Feature",
    geometry: {
      type: "MultiPolygon",
      coordinates: list.map((part) => part.rings),
    },
    ...rest,
  });
  if (!COUNTRIES[code] || /Ashmore|Indian Ocean/.test(properties.name)) {
    return shape(parts, { properties });
  }

  // The part people think of as the country: its largest piece of land, the
  // one with the capital and every island near them
  const capital = COUNTRIES[code][2];
  const away = (part) =>
    Math.min(...part.points.map((point) => angle(vector(capital), point)));
  const home = parts.reduce((a, b) => (away(b) < away(a) ? b : a));
  const tiny = circle(parts[0].points).radius < 0.45 * RAD;
  const near = new Set(tiny ? [home] : [parts[0], home]);
  let ring = circle([...near].flatMap((part) => part.points));
  for (let grew = true; grew;) {
    grew = false;
    for (const part of parts) {
      if (near.has(part)) continue;
      const gap = Math.min(
        ...part.points.map((point) => angle(ring.middle, point) - ring.radius),
      );
      const reach = Math.max(ring.radius * 0.35, 1.2 * RAD);
      if (gap > Math.min(reach, 4 * RAD)) continue;
      near.add(part);
      ring = circle([...near].flatMap((p) => p.points));
      grew = true;
    }
  }

  const main = tiny || home.area > parts[0].area * 0.3 ? home : parts[0];
  const { radius } = circle(main.points);
  return shape([...near, ...parts.filter((part) => !near.has(part))], {
    id: code,
    properties: {
      // How many of the polygons belong to that part
      near: near.size,
      // Where its label or marker goes. Tiny countries get it at the capital.
      at: tiny ? capital : inside(main.rings, circle(main.points)),
      // Where to look to see all of it: longitude, latitude and radius
      view: [...lonLat(ring.middle), +(ring.radius / RAD).toFixed(2)],
      // Radius of its main piece of land
      size: +(radius / RAD).toFixed(2),
    },
  });
});

const missing = Object.keys(COUNTRIES).filter(
  (code) => !shapes.some((shape) => shape.id === code),
);
if (missing.length) throw new Error(`No shape for ${missing}`);

const result = quantize(
  toTopology({ world: { type: "FeatureCollection", features: shapes } }),
  4e4,
);
delete result.bbox;
writeFileSync(
  new URL("world.json", import.meta.url),
  JSON.stringify(result) + "\n",
);
console.log(
  `${shapes.length} places, ${result.arcs.reduce((sum, arc) => sum + arc.length, 0)} points`,
);
