// What the player knows. It is kept in this browser and nowhere else.

const KEY = "flag-icons:game";
const DAY = 24 * 60 * 60 * 1000;

// Days until a country has to be asked again, by how often it was right
const REST = [0, 1, 3, 7, 16, 35, 90];

const fresh = () => ({
  version: 1,
  known: {}, // code: { topic: [level, when to ask again] }
  best: {}, // "mode place topics": score
  stars: {}, // "place topics": 2 or 3
  streak: { day: "", length: 0 },
  daily: null, // { day, marks }
  topics: ["flags", "capitals", "map"],
  place: "world",
});

export const state = fresh();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.version === 1) Object.assign(state, saved);
  } catch {
    // Storage is blocked or broken, so this visit starts from nothing
  }
}

load();
// The game can be open twice, for example in a tab and as an app
addEventListener("storage", ({ key }) => key === KEY && load());

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // The game still works, it just won't remember
  }
}

export function reset() {
  const { topics, place } = state;
  Object.assign(state, fresh(), { topics, place });
  save();
}

export const today = (offset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
};

export const level = (code, topic) => state.known[code]?.[topic]?.[0] ?? 0;

export const isDue = (code, topic) =>
  level(code, topic) > 0 && state.known[code][topic][1] <= Date.now();

export function record(code, topic, right) {
  const now = level(code, topic);
  // Asking again too soon proves nothing, so it doesn't raise the level
  if (right && now && !isDue(code, topic)) return;
  const next = right ? Math.min(now + 1, REST.length - 1) : 0;
  state.known[code] ??= {};
  state.known[code][topic] = [next, Date.now() + REST[next] * DAY];
  save();
}

// Passing a test proves enough to skip the lessons. When to ask again is spread
// over a week, or everything would fade on the same day.
export function skipLessons(code, topics) {
  state.known[code] ??= {};
  for (const topic of topics) {
    if (level(code, topic)) continue;
    const days = 2 + Math.random() * 6;
    state.known[code][topic] = [2, Date.now() + days * DAY];
  }
  save();
}

// Counts a day of play and returns how many there are in a row
export function playedToday() {
  const { streak } = state;
  if (streak.day !== today()) {
    streak.length = streak.day === today(-1) ? streak.length + 1 : 1;
    streak.day = today();
    save();
  }
  return streak.length;
}

export const currentStreak = () =>
  [today(), today(-1)].includes(state.streak.day) ? state.streak.length : 0;
