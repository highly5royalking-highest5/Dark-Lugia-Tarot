import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  clarifyCard,
  drawCards,
  getRemainingCount,
  loadDeckData,
  MINIMAL_DECK_FALLBACK,
  resetDeck
} from "../src/tarotEngine.js";

const deckText = await readFile(new URL("../assets/data/diablo-sanctuary-tarot.json", import.meta.url), "utf8");
const fullDeck = JSON.parse(deckText);

test("Sanctuary deck contains all 78 uniquely identified cards and required interpretations", () => {
  assert.equal(fullDeck.cards.length, 78);
  assert.equal(new Set(fullDeck.cards.map(card => card.id)).size, 78);
  assert.equal(fullDeck.cards.filter(card => card.arcana === "major").length, 22);
  assert.equal(fullDeck.cards.filter(card => card.arcana === "minor").length, 56);
  for (const card of fullDeck.cards) {
    assert.equal(typeof card.suit, "string");
    assert.equal(Number.isInteger(card.number), true);
    assert.equal(typeof card.arcana, "string");
    assert.ok(card.upright && card.reversed && card.shadowDecree);
  }
});

test("index.html embeds the full Sanctuary deck for file URL use", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const match = html.match(/      diablo: (\[[\s\S]*?\n      \])/);
  assert.ok(match, "Expected an inline Diablo deck");
  assert.deepEqual(JSON.parse(match[1]), fullDeck.cards);
  assert.match(html, /if \(window\.location\.protocol !== "file:"\)/);
});

test("local asset loader prefers the packaged relative JSON and returns the complete deck", async () => {
  const originalFetch = globalThis.fetch;
  const paths = [];
  globalThis.fetch = async path => {
    paths.push(path);
    return new Response(deckText, { status: 200 });
  };
  try {
    const data = await loadDeckData();
    assert.equal(paths[0], "./assets/data/diablo-sanctuary-tarot.json");
    assert.equal(data.cards.length, 78);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Android file asset path is used when the relative Capacitor asset is unavailable", async () => {
  const originalFetch = globalThis.fetch;
  const paths = [];
  globalThis.fetch = async path => {
    paths.push(path);
    return path.startsWith("file:///android_asset/")
      ? new Response(deckText, { status: 200 })
      : new Response("", { status: 404 });
  };
  try {
    const data = await loadDeckData();
    assert.deepEqual(paths, [
      "./assets/data/diablo-sanctuary-tarot.json",
      "file:///android_asset/diablo-sanctuary-tarot.json"
    ]);
    assert.equal(data.cards.length, 78);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("draws are distinct, seedable, orientation-aware, and clarify an anchor", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(deckText, { status: 200 });
  try {
    await loadDeckData();
    resetDeck(42);
    const first = drawCards(3, true, "reading-seed");
    resetDeck(42);
    const second = drawCards(3, true, "reading-seed");
    assert.deepEqual(first, second);
    assert.equal(new Set(first.map(card => card.id)).size, 3);
    assert.ok(first.every(card => card.meaning === (card.reversed ? card.reversedMeaning : card.upright)));

    resetDeck(42);
    const anchor = fullDeck.cards[0];
    const clarifier = clarifyCard(anchor.id);
    assert.equal(clarifier.clarifies, anchor.id);
    assert.notEqual(clarifier.id, anchor.id);
    assert.equal(clarifier.anchor.id, anchor.id);
    assert.equal(clarifier.anchor.meaning, anchor.upright);
    assert.ok(clarifier.shadowDecree);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("offline path failures fall back to a usable built-in deck", async () => {
  const originalFetch = globalThis.fetch;
  const originalCapacitor = globalThis.Capacitor;
  globalThis.fetch = async () => { throw new TypeError("offline"); };
  delete globalThis.Capacitor;
  try {
    const data = await loadDeckData();
    assert.equal(data, MINIMAL_DECK_FALLBACK);
    resetDeck(1);
    assert.equal(drawCards(5, false).length, 5);
    assert.equal(getRemainingCount(), 0);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalCapacitor !== undefined) globalThis.Capacitor = originalCapacitor;
  }
});
