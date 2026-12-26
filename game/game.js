import { AREAS, CONTINENTS, COUNTRIES, THE } from "./countries.js";
import { drawShape, Globe, readWorld } from "./globe.js";
import {
  currentStreak,
  isDue,
  level,
  playedToday,
  record,
  reset,
  save,
  skipLessons,
  state,
  today,
} from "./progress.js";
import {
  ALL,
  areaOf,
  dailyQuestions,
  lookalikes,
  makeQuestion,
  shuffle,
} from "./quiz.js";

const TOPICS = {
  flags: "Flags",
  capitals: "Capitals",
  map: "Map",
  shapes: "Shapes",
};
const LIVES = 3;
const SPRINT = 60_000;
const SMALLEST_SHAPE = 0.006; // smaller countries look like a dot
const PAGE = "https://flagicons.lipis.dev/game/";

// A good order to learn the world in. Your own continent comes last, because
// you know it best.
const ROUTE =
  "south-america east-asia north-africa southeast-asia middle-east north-america east-africa south-asia southern-africa caribbean west-africa central-asia oceania central-africa indian-ocean western-europe northern-europe southern-europe eastern-europe balkans".split(
    " ",
  );

const $ = (id) => document.getElementById(id);
const panel = $("panel");

const name = (code) => COUNTRIES[code][0];
const capital = (code) => COUNTRIES[code][1];
const hook = (code) => COUNTRIES[code][3];
const inText = (code) => (THE.has(code) ? `the ${name(code)}` : name(code));
const placeInText = (place) =>
  place.the
    ? `the ${place.name}`
    : place.name.replace(/^(The|All)/, (word) => word.toLowerCase());
const flagUrl = (code) => `../flags/4x3/${code}.svg`;
const flag = (code, alt = "") =>
  `<img class="flag" src="${flagUrl(code)}" alt="${alt}" draggable="false" />`;
const icon = (id) =>
  `<svg class="icon" aria-hidden="true"><use href="#i-${id}" /></svg>`;
const count = (number, one, many = `${one}s`) =>
  `${number} ${number === 1 ? one : many}`;

let globe;
let round = null;
let timer = 0;

// ---------------------------------------------------------------- Progress

const canAsk = (code, topic) =>
  topic !== "shapes" || globe.place(code).size > SMALLEST_SHAPE;
const topicsOf = (code) => state.topics.filter((topic) => canAsk(code, topic));
const isKnown = (code) => {
  const topics = topicsOf(code);
  return topics.length > 0 && topics.every((topic) => level(code, topic));
};
const isFading = (code) =>
  isKnown(code) && topicsOf(code).some((topic) => isDue(code, topic));
const isStarted = (code) =>
  !isKnown(code) && topicsOf(code).some((topic) => level(code, topic));

const WORLD = { id: "world", name: "The whole world", codes: ALL };

function findPlace(id) {
  const continent = CONTINENTS.find((other) => other.id === id);
  if (!continent) return AREAS.find((area) => area.id === id) ?? WORLD;
  const areas = AREAS.filter((area) => area.continent === id);
  const codes = areas.flatMap((area) => area.codes);
  if (areas.length === 1) return { ...continent, codes };
  const name = `All of ${placeInText(continent)}`;
  return { ...continent, name, the: false, codes };
}

// The places to choose from: every continent, or the areas of one of them
const placesIn = (tab) => {
  if (tab === WORLD.id) {
    return [
      WORLD,
      ...CONTINENTS.map(({ id, name }) => ({ ...findPlace(id), name })),
    ];
  }
  const areas = AREAS.filter((area) => area.continent === tab);
  return areas.length > 1 ? [findPlace(tab), ...areas] : areas;
};
const tabOf = ({ id, continent }) => continent ?? id;

const askable = (place) => place.codes.filter((code) => topicsOf(code).length);
const knownIn = (place) => place.codes.filter(isKnown).length;
const scoreKey = (...parts) =>
  [
    ...parts,
    ...Object.keys(TOPICS).filter((t) => state.topics.includes(t)),
  ].join(" ");

// One star for knowing every country, two for passing the test, three for
// passing it without a mistake
const starsOf = (place) =>
  state.stars[scoreKey(place.id)] ?? (askable(place).every(isKnown) ? 1 : 0);
const allStars = () => {
  const places = [WORLD, ...CONTINENTS, ...AREAS].map(({ id }) => id);
  const ids = [...new Set(places)];
  const earned = ids.reduce((sum, id) => sum + starsOf(findPlace(id)), 0);
  return { earned, total: ids.length * 3 };
};
const stars = (amount) =>
  `<span class="stars" role="img" aria-label="${count(amount, "star")} of 3" title="One star for learning every country, two for passing the test, three for no mistakes">${[
    0, 1, 2,
  ]
    .map((i) => `<i class="${i < amount ? "on" : ""}">★</i>`)
    .join("")}</span>`;

// ------------------------------------------------------------------- Globe

function viewOf(code) {
  const place = globe.place(code);
  const [lon, lat, radius] = place.view;
  // Show enough around it to recognise the neighbourhood
  const distances = ALL.map((other) => {
    const [a, b] = [place.at, globe.place(other).at];
    return Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  }).sort((a, b) => a - b);
  const around = (distances[3] * 180) / Math.PI;
  return [lon, lat, Math.min(70, Math.max(radius * 2.1, around * 1.2, 6))];
}

function showMyGlobe(fly = true) {
  const place = findPlace(state.place);
  const beginner = !Object.keys(state.known).length;
  globe.show({
    flags: new Map(
      ALL.filter((code) => beginner || isKnown(code)).map((code) => [
        code,
        !beginner && isFading(code) ? 0.35 : 1,
      ]),
    ),
    known: new Set(beginner ? [] : ALL.filter(isStarted)),
    focus: place === WORLD ? null : new Set(place.codes),
    marks: new Map(),
    names: "all",
    capital: null,
    pick: false,
  });
  globe.spin(place === WORLD);
  if (fly) globe.fly(place.view ?? [15, 15, 90]);
}

function showCountry(code, scene = {}) {
  globe.show({
    flags: new Map([[code, 1]]),
    known: new Set(),
    focus: new Set(areaOf(code).codes),
    marks: new Map(),
    names: new Set([code]),
    capital: { id: code, at: COUNTRIES[code][2], name: capital(code) },
    pick: false,
    ...scene,
  });
  globe.fly(viewOf(code));
}

// ------------------------------------------------------------------ Panel

function render(html, screen) {
  clearTimeout(timer);
  // A choice on the home screen draws it again, and that shouldn't be felt
  const again = screen === "home" && document.body.dataset.screen === screen;
  const top = again ? panel.querySelector(".scroll").scrollTop : 0;
  document.body.dataset.screen = screen;
  panel.innerHTML = html;
  panel.querySelector(".scroll").scrollTop = top;
}

const later = (task, delay) => {
  clearTimeout(timer);
  timer = setTimeout(task, delay);
};

function announce(text) {
  $("live").textContent = text;
}

function toast(text, time = 2200) {
  const box = $("toast");
  box.textContent = text;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), time);
}

// -------------------------------------------------------------------- Home

function home() {
  round = null;
  renderHome();
  showMyGlobe();
}

function renderHome() {
  const place = findPlace(state.place);
  const beginner = !Object.keys(state.known).length;
  const known = ALL.filter(isKnown).length;
  const fading = ALL.filter(isFading).length;
  const streak = currentStreak();
  const { earned, total: possible } = allStars();
  const tab = tabOf(place);
  const plan = planLesson(place);
  const total = askable(place).length;
  const best = state.best[scoreKey("sprint", place.id)];
  const daily = state.daily?.day === today() && state.daily.marks;
  const right = daily && daily.filter(Boolean).length;

  const placeButton = (other) => {
    const all = askable(other).length;
    const done = knownIn(other);
    return `
      <button type="button" class="place" data-place="${other.id}"
        aria-pressed="${other.id === place.id}">
        <span class="place-name">${other.name}</span>
        <span class="place-done">${done}/${all} ${stars(starsOf(other))}</span>
        <span class="meter"><i style="width: ${(done / all) * 100}%"></i></span>
      </button>`;
  };

  render(
    `
    <div class="scroll">
      <section class="score">
        ${
          beginner
            ? `<p class="lead">Learn countries or pass tests to put their
                flags on your globe. This is how all ${ALL.length} look.</p>`
            : `<p class="score-line"><b>${known}</b> of ${ALL.length}
                flags on your globe</p>
              <span class="tags">
                ${earned ? `<span class="tag"><i class="star">★</i> ${earned} of ${possible}</span>` : ""}
                ${streak > 1 ? `<span class="tag">${streak} days in a row</span>` : ""}
              </span>`
        }
        ${
          fading
            ? `<button type="button" class="refresh" data-do="refresh">
                ${count(fading, "flag is", "flags are")} fading.
                <b>Refresh ${fading === 1 ? "it" : "them"}</b>
              </button>`
            : ""
        }
      </section>

      <section>
        <h2>What do you want to learn?</h2>
        <div class="topics">
          ${Object.entries(TOPICS)
            .map(
              ([topic, label]) => `
              <button type="button" class="topic" data-topic="${topic}"
                aria-pressed="${state.topics.includes(topic)}">
                ${icon(topic)} ${label}
              </button>`,
            )
            .join("")}
        </div>
      </section>

      <section>
        <h2 class="where">Where?</h2>
        <div class="tabs">
          ${[{ id: WORLD.id, name: "World" }, ...CONTINENTS]
            .map(
              (other) => `
              <button type="button" class="tab" data-place="${other.id}"
                aria-pressed="${other.id === tab}">${other.name}</button>`,
            )
            .join("")}
        </div>
        <div class="places">
          ${placesIn(tab).map(placeButton).join("")}
        </div>
      </section>

      <footer class="foot">
        <p>Your progress stays in this browser.
          ${beginner ? "" : `<button type="button" class="link" data-do="reset">Start over</button>`}
        </p>
        <p>Flags by <a href="../">flag-icons</a>, map by
          <a href="https://www.naturalearthdata.com">Natural Earth</a></p>
      </footer>
    </div>

    <div class="play">
      <button type="button" class="button primary" data-do="learn">
        ${icon("learn")}
        <span>Learn <small>${plan.label}</small></span>
      </button>
      <div class="modes">
        <button type="button" class="mode" data-do="test">
          ${icon("test")} Test
          <small>${total} countries, ${LIVES} lives</small>
        </button>
        <button type="button" class="mode" data-do="sprint">
          ${icon("sprint")} Sprint
          <small>${best ? `Your best: ${best}` : "60 seconds"}</small>
        </button>
        <button type="button" class="mode" data-do="daily">
          ${icon(daily ? "check" : "daily")} Daily
          <small>${daily ? `${right} of 10 today` : "Same 10 for everyone"}</small>
        </button>
      </div>
    </div>`,
    "home",
  );
}

// ------------------------------------------------------------------ Lesson

const homeContinent = {
  Europe: "europe",
  Asia: "asia",
  Africa: "africa",
  America: "americas",
  Australia: "oceania",
  Pacific: "oceania",
}[Intl.DateTimeFormat().resolvedOptions().timeZone?.split("/")[0]];

// Splits what is left into groups of about five, so no group is tiny
const groupSize = (left) => Math.ceil(left / Math.ceil(left / 5));

function planLesson(place) {
  const isNew = (code) => topicsOf(code).some((topic) => !level(code, topic));
  const areas =
    place.codes === ALL || !place.continent
      ? AREAS.filter((area) => place.codes.includes(area.codes[0]))
      : [place];
  const order = (area) =>
    ROUTE.indexOf(area.id) + (area.continent === homeContinent ? 100 : 0);
  const [area] = areas
    .map((other) => ({ ...other, left: other.codes.filter(isNew) }))
    .filter(({ left }) => left.length)
    // Finish the area that was started before opening another one
    .sort(
      (a, b) =>
        b.codes.some(isKnown) - a.codes.some(isKnown) || order(a) - order(b),
    );

  const pairs = askable(place).flatMap((code) =>
    topicsOf(code).map((topic) => ({ code, topic })),
  );
  const due = pairs.filter(({ code, topic }) => isDue(code, topic));

  if (area) {
    const codes = area.left.slice(0, groupSize(area.left.length));
    const amount = count(codes.length, "new country", "new countries");
    return {
      area,
      codes,
      items: codes
        .flatMap((code) => topicsOf(code).map((topic) => ({ code, topic })))
        .filter(({ code, topic }) => !level(code, topic) || isDue(code, topic)),
      label: `${amount} in ${placeInText(area)}`,
    };
  }
  if (due.length) {
    return {
      codes: [],
      items: shuffle(due).slice(0, 12),
      label: "Refresh what is fading",
    };
  }
  return {
    codes: [],
    items: shuffle(pairs)
      .sort((a, b) => level(a.code, a.topic) - level(b.code, b.topic))
      .slice(0, 10),
    label: "Practise the ones you know least",
  };
}

// Mixes the topics and keeps questions about one country apart
function spread(items) {
  const left = shuffle(items);
  const result = [];
  while (left.length) {
    const recent = result.slice(-2).map(({ code }) => code);
    const index = left.findIndex(({ code }) => !recent.includes(code));
    result.push(...left.splice(Math.max(0, index), 1));
  }
  return result;
}

function startLesson({ area, codes, items }) {
  begin({
    mode: "learn",
    area,
    cards: codes,
    codes,
    queue: spread(items),
    total: items.length,
  });
  if (codes.length) renderLessonCard(0);
  else ask();
}

function countryCard(code) {
  const { neighbours } = globe.place(code);
  const near = [...neighbours].sort(
    (a, b) => globe.place(b).size - globe.place(a).size,
  );
  const similar = lookalikes(code).slice(0, 3);
  return `
    <div class="card">
      <div class="card-top">
        ${flag(code, `Flag of ${inText(code)}`)}
        <div>
          <h2 tabindex="-1">${name(code)}</h2>
          <p class="card-capital">${icon("capitals")} ${capital(code)}</p>
        </div>
      </div>
      <p class="card-hook">${hook(code)}</p>
      <p class="card-place">In ${placeInText(areaOf(code))}${
        near.length
          ? `, next to ${near
              .slice(0, 6)
              .map(name)
              .join(
                ", ",
              )}${near.length > 6 ? ` and ${near.length - 6} more` : ""}.`
          : ". No land borders."
      }</p>
      ${
        similar.length
          ? `<div class="similar"><h3>Easy to mix up with</h3>
              ${similar
                .map(
                  (other) =>
                    `<figure>${flag(other)}<figcaption>${name(other)}</figcaption></figure>`,
                )
                .join("")}</div>`
          : ""
      }
    </div>`;
}

function renderLessonCard(index) {
  const code = round.cards[index];
  const last = index === round.cards.length - 1;
  round.card = index;
  render(
    `
    ${hud(`<span class="hud-text">New: ${index + 1} of ${round.cards.length}</span>`)}
    <div class="scroll">${countryCard(code)}</div>
    <div class="actions">
      ${last ? "" : `<button type="button" class="button" data-do="skip">Skip to the quiz</button>`}
      <button type="button" class="button primary" data-do="next-card">
        ${last ? "Start the quiz" : "Next"}
      </button>
    </div>`,
    "card",
  );
  panel.querySelector("h2").focus({ preventScroll: true });
  showCountry(code, {
    names: new Set([code, ...globe.place(code).neighbours]),
    marks: new Map([[code, "right"]]),
  });
}

// ------------------------------------------------------------------ Rounds

function begin(options) {
  round = {
    done: 0,
    right: 0,
    marks: [],
    missed: new Map(), // code: topics
    question: null,
    answered: false,
    ...options,
  };
  globe.spin(false);
  leaveHome();
}

// Makes the back button of the browser go home
function leaveHome() {
  if (!history.state?.away) history.pushState({ away: true }, "");
}

function startTest(place) {
  const codes = shuffle(askable(place));
  begin({
    mode: "test",
    place,
    lives: LIVES,
    total: codes.length,
    queue: codes.map((code, i) => {
      const topics = topicsOf(code);
      return { code, topic: topics[i % topics.length] };
    }),
  });
  ask();
}

function startSprint(place) {
  begin({ mode: "sprint", place, queue: [], left: SPRINT });
  let last = performance.now();
  const own = round;
  const tick = setInterval(() => {
    const now = performance.now();
    if (round !== own || round.over) return clearInterval(tick);
    // The clock only runs while there is a question to answer
    if (!round.answered) round.left -= Math.min(200, now - last);
    last = now;
    const clock = $("clock");
    if (clock) {
      clock.textContent = Math.max(0, Math.ceil(round.left / 1000));
      clock.classList.toggle("low", round.left < 10_000);
    }
    if (round.left <= 0) finish();
  }, 100);
  ask();
}

function startDaily() {
  if (state.daily?.day === today()) {
    begin({ mode: "daily", ...state.daily, missed: new Map(), over: true });
    return renderDailyEnd();
  }
  const queue = dailyQuestions(today(), canAsk);
  begin({ mode: "daily", day: today(), queue, total: queue.length });
  ask();
}

function nextQuestion() {
  const { mode, queue, place } = round;
  if (mode === "sprint" && !queue.length) {
    for (const code of shuffle(askable(place))) {
      const topics = topicsOf(code);
      const topic = topics[Math.floor(Math.random() * topics.length)];
      queue.push({ code, topic });
    }
  }
  const item = queue.shift();
  if (!item) return null;
  const question = item.options ? item : makeQuestion(item.code, item.topic);
  // Load the flags before they are needed
  for (const code of [item.code, ...question.options]) {
    new Image().src = flagUrl(code);
  }
  return question;
}

function hud(status) {
  return `
    <div class="hud">
      <button type="button" class="round-button" data-do="quit"
        aria-label="Leave" title="Leave">${icon("close")}</button>
      ${status}
    </div>`;
}

function roundStatus() {
  const { mode, done, total, right, lives, left, marks, answered } = round;
  const now = answered ? done : done + 1;
  if (mode === "learn") {
    return `<span class="meter" role="img" aria-label="${done} of ${total}">
      <i style="width: ${(done / total) * 100}%"></i></span>`;
  }
  if (mode === "test") {
    return `<span class="hud-text">${now} of ${total}</span>
      <span class="lives" role="img" aria-label="${count(lives, "life", "lives")} left">
        ${Array.from({ length: LIVES }, (_, i) => `<i class="${i < lives ? "on" : ""}">${icon("test")}</i>`).join("")}
      </span>`;
  }
  if (mode === "sprint") {
    return `<span class="hud-text">${right} right</span>
      <span class="clock"><b id="clock">${Math.ceil(left / 1000)}</b> s</span>`;
  }
  return `<span class="dots" role="img" aria-label="Question ${now} of ${total}">
    ${Array.from({ length: total }, (_, i) => `<i class="${i < marks.length ? (marks[i] ? "right" : "wrong") : i === done ? "now" : ""}"></i>`).join("")}
  </span>`;
}

const PROMPTS = {
  "flag-name": () => "Whose flag is this?",
  "name-flag": (code) => `Which is the flag of <b>${inText(code)}</b>?`,
  "name-capital": (code) => `What is the capital of <b>${inText(code)}</b>?`,
  "capital-name": (code) =>
    `<b>${capital(code)}</b> is the capital of which country?`,
  find: (code) => `Find <b>${inText(code)}</b> on the globe`,
  locate: () => "Which country is this?",
  "shape-name": () => "Which country has this shape?",
};

function ask() {
  if (round.lives === 0) return finish();
  const question = round.next ?? nextQuestion();
  if (!question) return finish();
  round.next = nextQuestion();
  round.question = question;
  round.answered = false;
  const { code, kind, options } = question;

  const media = {
    "flag-name": flag(code, "The flag to name"),
    "name-capital": flag(code),
    find: flag(code),
    "shape-name": `<canvas class="shape" role="img" aria-label="The outline of a country"></canvas>`,
  }[kind];
  const choices =
    kind === "name-flag"
      ? options
          .map(
            (option, i) => `
            <button type="button" class="option option-flag" data-answer="${option}">
              ${flag(option, `Flag ${i + 1}`)}
              <span class="option-more">${name(option)}</span>
            </button>`,
          )
          .join("")
      : options
          .map(
            (option, i) => `
            <button type="button" class="option" data-answer="${option}">
              <kbd aria-hidden="true">${i + 1}</kbd>
              <span>${kind === "name-capital" ? capital(option) : name(option)}</span>
              <span class="option-more">${
                {
                  "name-capital": name(option),
                  "capital-name": capital(option),
                }[kind] ?? flag(option)
              }</span>
            </button>`,
          )
          .join("");

  render(
    `
    ${hud(roundStatus())}
    <div class="scroll">
      <div class="question" data-kind="${kind}">
        ${media ?? ""}
        <h2 tabindex="-1">${PROMPTS[kind](code)}</h2>
        ${options.length ? `<div class="options">${choices}</div>` : ""}
      </div>
    </div>
    <div class="feedback" id="feedback"></div>`,
    "ask",
  );
  panel.querySelector("h2").focus({ preventScroll: true });
  if (kind === "shape-name") {
    const canvas = panel.querySelector(".shape");
    drawShape(canvas, globe.place(code), getComputedStyle(canvas).color);
  }

  // Never give the answer away on the globe
  const given = ["name-flag", "name-capital", "locate"].includes(kind);
  globe.show({
    flags: new Map(),
    known: new Set(),
    focus: kind === "find" || given ? new Set(areaOf(code).codes) : null,
    marks: new Map(given ? [[code, "target"]] : []),
    names:
      kind === "name-flag" || kind === "name-capital" ? new Set([code]) : null,
    capital: null,
    pick: kind === "find",
  });
  const pace = round.mode === "sprint" ? 350 : 900;
  if (given) globe.fly(viewOf(code), pace);
  else if (kind === "find") globe.fly(areaOf(code).view, pace);
}

function answer(picked) {
  const { question, mode } = round;
  if (!question || round.answered) return;
  round.answered = true;
  const { code, topic, kind } = question;
  const right = picked === code;
  record(code, topic, right);
  round.marks.push(right ? 1 : 0);

  if (right) round.right++;
  else {
    if (!round.missed.has(code)) round.missed.set(code, new Set());
    round.missed.get(code).add(topic);
    if (mode === "test") round.lives--;
  }
  // A lesson isn't over until everything was right once
  if (mode === "learn" && !right) {
    round.queue.splice(Math.min(3, round.queue.length), 0, { code, topic });
  } else round.done++;

  for (const button of panel.querySelectorAll("[data-answer]")) {
    const own = button.dataset.answer;
    button.disabled = true;
    button.classList.toggle("right", own === code);
    button.classList.toggle("wrong", own === picked && !right);
  }
  panel
    .querySelector(".question")
    .classList.add("answered", right ? "was-right" : "was-wrong");
  const status = panel.querySelector(".hud");
  status.outerHTML = hud(roundStatus());

  // Show where it is, whatever the question was
  const marks = new Map([[code, "right"]]);
  if (!right && (kind === "find" || kind === "locate")) {
    marks.set(picked, "wrong");
  }
  globe.show({
    flags: new Map([[code, 1]]),
    focus: new Set(areaOf(code).codes),
    marks,
    names: new Set(marks.keys()),
    capital:
      topic === "capitals"
        ? { id: code, at: COUNTRIES[code][2], name: capital(code) }
        : null,
    pick: false,
  });
  const visible = kind === "find" || kind === "locate";
  if (!visible && !(mode === "sprint" && right)) {
    globe.fly(viewOf(code), mode === "sprint" ? 350 : 700);
  }

  // The button that was pressed can't keep the focus
  panel.querySelector("h2").focus({ preventScroll: true });
  if (right) {
    announce("Right");
    return later(ask, mode === "sprint" ? 450 : 1200);
  }
  const wrongLine = kind === "find" ? `That is ${inText(picked)}. ` : "";
  const rightLine =
    topic === "capitals"
      ? `The capital of ${inText(code)} is ${capital(code)}.`
      : `${kind === "find" ? `${name(code)} is here.` : `It is ${inText(code)}.`}`;
  announce(`Wrong. ${wrongLine}${rightLine}`);
  $("feedback").innerHTML = `
    <p><b>${wrongLine}${rightLine}</b> ${hook(code)}</p>
    ${mode === "sprint" ? "" : `<button type="button" class="button primary" data-do="next">Next</button>`}`;
  if (mode === "sprint") return later(ask, 2000);
  panel.querySelector("[data-do=next]").focus({ preventScroll: true });
}

// -------------------------------------------------------------------- Ends

function missedList() {
  if (!round.missed.size) return "";
  return `
    <h3>To look at again</h3>
    <ul class="missed">
      ${[...round.missed.keys()]
        .map(
          (code) => `
          <li><button type="button" data-look="${code}">${flag(code)}
            <span><b>${name(code)}</b> ${capital(code)}</span></button></li>`,
        )
        .join("")}
    </ul>`;
}

function renderEnd({ title, text = "", extra = "", buttons }) {
  render(
    `
    ${hud("")}
    <div class="scroll">
      <div class="end">
        <h2 tabindex="-1">${title}</h2>
        ${text ? `<p>${text}</p>` : ""}
        ${extra}
        ${round.mode === "learn" ? "" : missedList()}
      </div>
    </div>
    <div class="actions">${buttons}</div>`,
    "end",
  );
  panel.querySelector("h2").focus({ preventScroll: true });
}

const button = (action, label, primary) =>
  `<button type="button" class="button ${primary ? "primary" : ""}" data-do="${action}">${label}</button>`;

function finish() {
  if (round.over) return;
  round.over = true;
  clearTimeout(timer);
  playedToday();
  // Browsers keep the data of an app for longer if it asks. In a tab this could
  // open a question, so don't.
  if (matchMedia("(display-mode: standalone)").matches) {
    navigator.storage?.persist?.();
  }
  const ends = {
    learn: renderLearnEnd,
    test: renderTestEnd,
    sprint: renderSprintEnd,
    daily: renderDailyEnd,
  };
  ends[round.mode]();
}

function renderLearnEnd() {
  const { codes, area } = round;
  const place = area ? findPlace(area.id) : findPlace(state.place);
  const left = askable(place).length - knownIn(place);
  const plan = planLesson(findPlace(state.place));
  renderEnd({
    title: codes.length
      ? `${count(codes.length, "new flag")} on your globe`
      : "All fresh again",
    text: codes.length
      ? left
        ? `${count(left, "country", "countries")} to go in ${placeInText(place)}.`
        : `That was the last one. You know all of ${placeInText(place)}. Now pass the test for a second star.`
      : "The longer you remember a country, the longer its flag stays bright.",
    extra: codes.length
      ? `<ul class="fresh">${codes.map((code) => `<li>${flag(code)} ${name(code)}</li>`).join("")}</ul>`
      : "",
    buttons:
      codes.length && !left
        ? button("quit", "Done") + button("test-area", "Take the test", true)
        : button("quit", "Done") +
          (plan.codes.length ? button("learn", "Learn more", true) : ""),
  });
  raiseFlags(codes, place);
}

// Puts new flags on the globe, one by one
function raiseFlags(codes, place) {
  lookBack(place);
  const flags = new Map(
    ALL.filter((code) => isKnown(code) && !codes.includes(code)).map((code) => [
      code,
      isFading(code) ? 0.35 : 1,
    ]),
  );
  globe.show({ flags });
  const own = round;
  const pause = Math.min(280, 3000 / codes.length);
  codes.filter(isKnown).forEach((code, i) => {
    const raise = () => {
      if (round !== own || document.body.dataset.screen !== "end") return;
      flags.set(code, 1);
      globe.show({ flags });
    };
    setTimeout(raise, 900 + i * pause);
  });
}

function renderTestEnd() {
  const { place, right, total, lives } = round;
  const passed = lives > 0;
  const raised = [];
  if (passed) {
    const key = scoreKey(place.id);
    const earned = round.missed.size ? 2 : 3;
    state.stars[key] = Math.max(state.stars[key] ?? 0, earned);
    for (const code of askable(place)) {
      if (isKnown(code) || round.missed.has(code)) continue;
      skipLessons(code, topicsOf(code));
      raised.push(code);
    }
    save();
  }
  const up = raised.length
    ? `, and ${count(raised.length, "flag")} went up at once`
    : "";
  renderEnd({
    title: passed
      ? round.missed.size
        ? `You passed: ${place.name}`
        : `Perfect: ${place.name}`
      : `${right} of ${total}`,
    text: passed
      ? round.missed.size
        ? `${right} of ${total} right${up}. Do it without a mistake for the third star.`
        : `${total} of ${total} right${up}. All three stars are yours.`
      : "Three mistakes, so that is it for this one. Learn the ones you missed and come back.",
    extra: passed ? `<p class="big-stars">${stars(starsOf(place))}</p>` : "",
    buttons: endButtons(
      passed ? "Done" : "Try again",
      passed ? "quit" : "test",
    ),
  });
  raiseFlags(raised, place);
}

function renderSprintEnd() {
  const { place, right } = round;
  const key = scoreKey("sprint", place.id);
  const before = state.best[key] ?? 0;
  if (right > before) {
    state.best[key] = right;
    save();
  }
  renderEnd({
    title: `${right} right in 60 seconds`,
    text: !right
      ? "Everyone starts somewhere. A lesson first will help."
      : right > before
        ? before
          ? `A new best. It was ${before}.`
          : `Your first score for ${placeInText(place)}.`
        : `Your best is ${before}.`,
    buttons: endButtons("Go again", "sprint"),
  });
  lookBack(place);
}

function renderDailyEnd() {
  const { marks, day } = round;
  if (state.daily?.day !== day) {
    state.daily = {
      day,
      marks,
      missed: [...round.missed].map(([code, topics]) => [code, [...topics]]),
    };
    save();
  }
  round.missed = new Map(
    state.daily.missed.map(([code, topics]) => [code, new Set(topics)]),
  );
  const right = marks.filter(Boolean).length;
  const streak = currentStreak();
  renderEnd({
    title: `${right} of ${marks.length} today`,
    text: `Ten new ones tomorrow.${streak > 1 ? ` You have played ${streak} days in a row.` : ""}`,
    extra: `
      <p class="dots big">${marks.map((mark) => `<i class="${mark ? "right" : "wrong"}"></i>`).join("")}</p>
      <button type="button" class="button share" data-do="share">${icon("share")} Share your result</button>`,
    buttons: endButtons("Done", "quit"),
  });
  lookBack(WORLD);
}

const endButtons = (label, action) =>
  round.missed.size
    ? button(action, label) + button("learn-missed", "Learn these", true)
    : (action === "quit" ? "" : button("quit", "Done")) +
      button(action, label, true);

function lookBack(place) {
  showMyGlobe(false);
  globe.fly(place.view ?? [15, 15, 90]);
  globe.spin(place === WORLD);
}

async function share() {
  const { marks, day } = round;
  const date = new Date(`${day}T12:00`).toLocaleDateString("en", {
    day: "numeric",
    month: "long",
  });
  const text = `Flag the World, ${date}: ${marks.filter(Boolean).length}/${marks.length}\n${marks.map((mark) => (mark ? "🟩" : "🟥")).join("")}\n${PAGE}?play=daily`;
  try {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ text });
    } else {
      await navigator.clipboard.writeText(text);
      toast("Copied, ready to paste");
    }
  } catch (error) {
    if (error.name !== "AbortError") toast("Sharing isn't available here");
  }
}

// ------------------------------------------------------------------- Atlas

function look(code) {
  const back = round ? "back-to-end" : "quit";
  const known = Object.entries(TOPICS).filter(([topic]) => canAsk(code, topic));
  const html = `
    <div class="hud">
      <button type="button" class="round-button" data-do="${back}"
        aria-label="Back" title="Back">${icon("back")}</button>
      <span class="hud-text">${areaOf(code).name}</span>
    </div>
    <div class="scroll">
      ${countryCard(code)}
      <p class="levels">
        ${known
          .map(
            ([topic, label]) =>
              `<span class="tag ${level(code, topic) ? "on" : ""}">${icon(level(code, topic) ? "check" : topic)} ${label}</span>`,
          )
          .join("")}
      </p>
    </div>`;
  if (round) round.end ??= [...panel.childNodes];
  else leaveHome();
  render(html, "card");
  panel.querySelector("h2").focus({ preventScroll: true });
  globe.spin(false);
  showCountry(code, {
    names: "all",
    marks: new Map([[code, "right"]]),
  });
}

function backToEnd() {
  panel.replaceChildren(...round.end);
  round.end = null;
  document.body.dataset.screen = "end";
  lookBack(round.place ?? WORLD);
}

// ------------------------------------------------------------------ Events

const ACTIONS = {
  learn: () => startLesson(planLesson(findPlace(state.place))),
  refresh() {
    const due = ALL.filter(isFading).flatMap((code) =>
      topicsOf(code)
        .filter((topic) => isDue(code, topic))
        .map((topic) => ({ code, topic })),
    );
    startLesson({ codes: [], items: shuffle(due).slice(0, 15) });
  },
  "learn-missed"() {
    const codes = [...round.missed.keys()].slice(0, 8);
    startLesson({
      codes,
      items: codes.flatMap((code) =>
        [...round.missed.get(code)].map((topic) => ({ code, topic })),
      ),
    });
  },
  test: () => startTest(round?.place ?? findPlace(state.place)),
  "test-area": () => startTest(findPlace(round.area.id)),
  sprint: () => startSprint(round?.place ?? findPlace(state.place)),
  daily: startDaily,
  "next-card": () =>
    round.card + 1 < round.cards.length
      ? renderLessonCard(round.card + 1)
      : ask(),
  skip: ask,
  next: ask,
  quit: () => (history.state?.away ? history.back() : home()),
  "back-to-end": backToEnd,
  share,
  reset() {
    // The Escape key leaves the last answer in place
    $("reset").returnValue = "no";
    $("reset").showModal();
  },
};

panel.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  const {
    topic,
    place,
    answer: picked,
    look: code,
    do: action,
  } = target.dataset;
  if (topic) {
    const on = state.topics.includes(topic);
    if (on && state.topics.length === 1) {
      return toast("Pick at least one thing to learn");
    }
    state.topics = Object.keys(TOPICS).filter((other) =>
      other === topic ? !on : state.topics.includes(other),
    );
    save();
    renderHome();
    showMyGlobe(false);
    panel.querySelector(`[data-topic=${topic}]`).focus();
  } else if (place) {
    const isTab = target.classList.contains("tab");
    state.place = place;
    save();
    renderHome();
    showMyGlobe();
    panel
      .querySelector(`.${isTab ? "tab" : "place"}[data-place=${place}]`)
      .focus({ preventScroll: true });
  } else if (picked) answer(picked);
  else if (code) look(code);
  else ACTIONS[action]?.();
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const { screen = "home" } = document.body.dataset;
  if (screen === "home") return;
  if (event.key === "Escape") return ACTIONS.quit();
  if (screen === "ask" && !round.answered && /^[1-4]$/.test(event.key)) {
    panel.querySelectorAll("[data-answer]")[event.key - 1]?.click();
  }
  const forward = ["Enter", "ArrowRight"].includes(event.key);
  if (forward && !event.target.closest("button, a, canvas")) {
    const next = panel.querySelector("[data-do=next], [data-do=next-card]");
    if (next) next.click();
    else if (screen === "ask" && round.answered) ask();
  }
});

addEventListener("popstate", home);

$("reset").addEventListener("close", (event) => {
  if (event.target.returnValue !== "yes") return;
  reset();
  home();
});

$("tools").addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (target) globe.zoomBy(Number(target.dataset.zoom));
});

// ------------------------------------------------------------ Theme and app

function applyTheme(choice) {
  document.documentElement.dataset.theme = choice;
  for (const other of document.querySelectorAll("[data-theme-choice]")) {
    other.setAttribute("aria-pressed", other.dataset.themeChoice === choice);
  }
  const background = getComputedStyle(document.body).backgroundColor;
  for (const meta of document.querySelectorAll("meta[name=theme-color]")) {
    meta.content = background;
  }
  globe?.readColors();
}

applyTheme(document.documentElement.dataset.theme || "system");
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () =>
  applyTheme(document.documentElement.dataset.theme),
);
document.querySelector(".themes").addEventListener("click", (event) => {
  const choice = event.target.closest("button")?.dataset.themeChoice;
  if (!choice) return;
  try {
    localStorage.setItem("flag-icons:theme", choice);
  } catch {
    // The choice lasts until the page is closed
  }
  applyTheme(choice);
});

let installer;
addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installer = event;
  $("install").hidden = false;
});
addEventListener("appinstalled", () => ($("install").hidden = true));
// Safari on iPhone and iPad can only explain how it is done
if (navigator.standalone === false) $("install").hidden = false;
$("install").addEventListener("click", async () => {
  if (!installer) return toast("Tap Share, then Add to Home Screen", 6000);
  await installer.prompt();
  $("install").hidden = true;
});

// The worker keeps the game itself. The flags come later, when the page is done
// with everything else.
async function saveForOffline() {
  if (!navigator.serviceWorker) return;
  await navigator.serviceWorker.register("sw.js");
  await navigator.serviceWorker.ready;
  const cache = await caches.open("flag-the-world-1");
  for (const code of ALL) {
    const saved = await cache.match(flagUrl(code));
    if (!saved) await cache.add(flagUrl(code));
  }
}
saveForOffline().catch(() => {});

// ------------------------------------------------------------------- Start

try {
  const response = await fetch("world.json");
  if (!response.ok) throw new Error(response.status);
  globe = new Globe($("globe"), readWorld(await response.json()), {
    flagUrl,
    nameOf: name,
  });
} catch (error) {
  panel.innerHTML = `<p class="loading">The map didn't load. Check your connection and <a href="">try again</a>.</p>`;
  throw error;
}

globe.onPick = (code, land) => {
  if (!round) return code ? look(code) : toast(land);
  if (document.body.dataset.screen !== "ask") return;
  if (round.question?.kind !== "find" || round.answered) return;
  if (code) answer(code);
  else toast(`That is ${land}, not one of the ${ALL.length}`);
};
globe.onTouch = () => {
  if (!round) globe.spin(false);
};

// The globe uses the space that the panel leaves free
const makeRoom = () => {
  const box = panel.getBoundingClientRect();
  const beside = box.left > 0;
  globe.setInset({
    top: beside ? 24 : 8 + document.querySelector(".bar").offsetHeight,
    right: beside ? innerWidth - box.left : 0,
    bottom: beside ? 24 : innerHeight - box.top,
    left: 0,
  });
};
new ResizeObserver(makeRoom).observe(panel);
addEventListener("resize", makeRoom);
makeRoom();

// Shortcuts of the app and shared links can start a round
const play = new URLSearchParams(location.search).get("play");
history.replaceState(null, "", location.pathname);
home();
if (["learn", "daily", "sprint"].includes(play)) ACTIONS[play]();
