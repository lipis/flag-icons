// Picks what to ask and which wrong answers to offer.

import { AREAS, LOOKALIKES, TWINS } from "./countries.js";

export const ALL = AREAS.flatMap((area) => area.codes);

const areaByCode = new Map(
  AREAS.flatMap((area) => area.codes.map((code) => [code, area])),
);
export const areaOf = (code) => areaByCode.get(code);

export const lookalikes = (code) => {
  const sets = LOOKALIKES.filter((set) => set.includes(code));
  return [...new Set(sets.flat())].filter((other) => other !== code);
};

// Random numbers that are the same for everyone who starts from the same text
export function seeded(text) {
  let seed = 0;
  for (const letter of text) {
    seed = Math.imul(seed ^ letter.codePointAt(0), 0x5bd1e995) + 0x6d2b79f5;
  }
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

export function shuffle(list, random = Math.random) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Every topic can be asked in both directions, except shapes
const KINDS = {
  flags: ["flag-name", "name-flag"],
  capitals: ["name-capital", "capital-name"],
  map: ["find", "locate"],
  shapes: ["shape-name"],
};

// Wrong answers that make you think: flags that look alike, then countries
// from the same area, then the same continent
function wrongAnswers(code, topic, random) {
  const area = areaOf(code);
  const similar =
    topic === "flags" ? shuffle(lookalikes(code), random).slice(0, 2) : [];
  const continent = AREAS.filter((a) => a.continent === area.continent);
  const result = [];
  for (const other of [
    ...similar,
    ...shuffle(area.codes, random),
    ...shuffle(
      continent.flatMap((a) => a.codes),
      random,
    ),
  ]) {
    const twin = TWINS[other];
    if (other === code || twin === code) continue;
    if (result.includes(other) || result.includes(twin)) continue;
    result.push(other);
    if (result.length === 3) break;
  }
  return result;
}

export function makeQuestion(code, topic, random = Math.random) {
  const kinds = KINDS[topic];
  const kind = kinds[Math.floor(random() * kinds.length)];
  const options =
    kind === "find"
      ? []
      : shuffle([code, ...wrongAnswers(code, topic, random)], random);
  return { code, topic, kind, options };
}

// Ten questions from ten different areas, the same for everyone on that day
export function dailyQuestions(day, canAsk) {
  const random = seeded(`Flag the World ${day}`);
  const topics = [
    ..."flags map capitals flags map capitals shapes flags map capitals".split(
      " ",
    ),
  ];
  return shuffle(AREAS, random)
    .slice(0, topics.length)
    .map((area, i) => {
      const codes = area.codes.filter((code) => canAsk(code, topics[i]));
      const code = codes[Math.floor(random() * codes.length)];
      return makeQuestion(code, topics[i], random);
    });
}
