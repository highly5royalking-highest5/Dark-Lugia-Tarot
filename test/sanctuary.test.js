import assert from "node:assert/strict";
import { test } from "node:test";
import { createSanctuary, DECKS, SLOTS } from "../src/sanctuary.js";

class FakeElement {
  constructor() {
    this.textContent = "";
    this.value = "";
    this.className = "";
    this.attributes = {};
    this.listeners = {};
    this.classes = new Set();
    this.classList = {
      toggle: (name, force) => {
        const enabled = force ?? !this.classes.has(name);
        if (enabled) this.classes.add(name);
        else this.classes.delete(name);
        return enabled;
      },
      contains: name => this.classes.has(name)
    };
  }
  addEventListener(type, listener) { this.listeners[type] = listener; }
  setAttribute(name, value) { this.attributes[name] = value; }
  click() { this.listeners.click?.(); }
  input() { this.listeners.input?.(); }
}

function makeApp({ saved = null, randomValues = [] } = {}) {
  const elements = new Map();
  const ids = [
    ...SLOTS.map(slot => `slot-${slot}`),
    "triptych-toggle", "spread-slots", "reading-notes", "status-text",
    "synthesis-text", "lugia-title", "active-deck-badge",
    "btn-diablo", "btn-shadow", "draw-all", "reset-spread",
    "tab-samoon", "tab-ramoon", "tab-apex"
  ];
  for (const id of ids) elements.set(id, new FakeElement());
  const document = { getElementById: id => elements.get(id) ?? null };
  const data = new Map(saved === null ? [] : [["darkLugiaSanctuary", saved]]);
  const storage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value)
  };
  let randomIndex = 0;
  const random = () => randomValues.length ? randomValues[randomIndex++ % randomValues.length] : 0;
  const app = createSanctuary(document, storage, random);
  return { app, data, elements, storage };
}

test("initialization loads both deck options and restores persisted form, deck, spread, and notes", () => {
  const saved = JSON.stringify({
    form: "apex",
    deck: "shadow",
    triptych: true,
    notes: "Remember the tide.",
    spread: {
      Past: { name: "Silver Wing", reversed: true, deck: "shadow" },
      Present: null,
      Future: { name: "Lunar Tide", reversed: false, deck: "shadow" }
    }
  });
  const { app, elements } = makeApp({ saved });
  app.initialize();

  assert.equal(app.getState().form, "apex");
  assert.equal(app.getState().deck, "shadow");
  assert.equal(app.getState().spread.Past.meaning, DECKS.shadow[2].rev);
  assert.equal(elements.get("reading-notes").value, "Remember the tide.");
  assert.equal(elements.get("active-deck-badge").textContent, "SHADOW ORACLE");
  assert.equal(elements.get("spread-slots").classList.contains("triptych-on"), true);
  assert.equal(elements.get("slot-Past").textContent, "Past\nSilver Wing\nReversed");
});

test("malformed saved data is surfaced and defaults are restored", () => {
  const { app, elements } = makeApp({ saved: "{broken json" });
  app.initialize();

  assert.equal(app.getState().deck, "diablo");
  assert.match(elements.get("status-text").textContent, /could not be loaded/);
  assert.equal(elements.get("slot-Past").textContent, "Past\n+ Draw Card\nEmpty");

  const invalidShape = makeApp({ saved: "null" });
  invalidShape.app.initialize();
  assert.equal(invalidShape.app.getState().form, "samoon");
  assert.match(invalidShape.elements.get("status-text").textContent, /could not be loaded/);
});

test("upright and reversed draws use the matching deck meaning and orientation", () => {
  const upright = makeApp({ randomValues: [0, 0.9] });
  upright.app.initialize();
  upright.app.drawSlot("Past");
  const uprightCard = upright.app.getState().spread.Past;
  assert.equal(uprightCard.reversed, false);
  assert.equal(uprightCard.meaning, DECKS.diablo[0].up);
  assert.match(upright.elements.get("slot-Past").textContent, /Upright$/);

  const reversed = makeApp({ randomValues: [0, 0.1] });
  reversed.app.initialize();
  reversed.app.drawSlot("Past");
  const reversedCard = reversed.app.getState().spread.Past;
  assert.equal(reversedCard.reversed, true);
  assert.equal(reversedCard.meaning, DECKS.diablo[0].rev);
  assert.match(reversed.elements.get("slot-Past").textContent, /Reversed$/);
});

test("drawing a full spread fills all positions with distinct cards and saves once", () => {
  const { app, data, elements } = makeApp({ randomValues: [0, 0.9] });
  app.initialize();
  let writes = 0;
  const setItem = data.set.bind(data);
  data.set = (...args) => { writes++; return setItem(...args); };

  elements.get("draw-all").click();
  const state = app.getState();
  assert.deepEqual(SLOTS.map(slot => state.spread[slot].deck), ["diablo", "diablo", "diablo"]);
  assert.equal(new Set(SLOTS.map(slot => state.spread[slot].name)).size, 3);
  assert.equal(writes, 1);
  for (const slot of SLOTS) assert.match(state.spread[slot].meaning, /.+/);
});

test("deck and form controls persist changes; saved readings remain rendered in synthesis", () => {
  const { app, data, elements } = makeApp();
  app.initialize();
  app.drawSlot("Present");
  elements.get("tab-ramoon").click();
  elements.get("btn-shadow").click();

  assert.equal(app.getState().form, "ramoon");
  assert.equal(app.getState().deck, "shadow");
  assert.equal(elements.get("tab-ramoon").attributes["aria-pressed"], "true");
  assert.equal(elements.get("btn-shadow").attributes["aria-pressed"], "true");
  assert.match(elements.get("synthesis-text").textContent, /Abyssal Tide lens/);
  assert.match(elements.get("synthesis-text").textContent, /Present \(/);

  elements.get("reading-notes").value = "A note";
  elements.get("reading-notes").input();
  const saved = JSON.parse(data.get("darkLugiaSanctuary"));
  assert.equal(saved.notes, "A note");
  assert.equal(saved.form, "ramoon");
  assert.equal(saved.deck, "shadow");
});

test("triptych toggles both layout and accessible state, and reset clears the spread", () => {
  const { app, elements } = makeApp();
  app.initialize();
  app.drawFullSpread();
  elements.get("triptych-toggle").click();
  assert.equal(elements.get("spread-slots").classList.contains("triptych-on"), true);
  assert.equal(elements.get("triptych-toggle").attributes["aria-pressed"], "true");
  assert.equal(elements.get("triptych-toggle").textContent, "Triptych View: ON");

  elements.get("reset-spread").click();
  assert.deepEqual(app.getState().spread, { Past: null, Present: null, Future: null });
  assert.match(elements.get("synthesis-text").textContent, /Click any slot/);
  elements.get("triptych-toggle").click();
  assert.equal(app.getState().triptych, false);
});

test("changing decks and redrawing a slot never reuses another slot's card", () => {
  const { app } = makeApp({ randomValues: [0, 0.9] });
  app.initialize();
  app.drawFullSpread();
  app.setDeck("shadow");
  app.drawSlot("Past");
  const state = app.getState();

  assert.equal(state.spread.Past.deck, "shadow");
  assert.equal(new Set(SLOTS.map(slot => state.spread[slot].name)).size, 3);
});

test("invalid forms, decks, and spread positions fail explicitly", () => {
  const { app } = makeApp();
  app.initialize();
  assert.throws(() => app.switchForm("unknown"), /Unknown form/);
  assert.throws(() => app.setDeck("unknown"), /Unknown deck/);
  assert.throws(() => app.drawSlot("Middle"), /Unknown spread slot/);
});
