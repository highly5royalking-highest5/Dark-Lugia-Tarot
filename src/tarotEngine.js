import bundledDeck from "../assets/data/diablo-sanctuary-tarot.json" with { type: "json" };

const FALLBACK_CARDS = bundledDeck.cards;
let deckData = bundledDeck;
let drawPile = [...FALLBACK_CARDS];
let randomSource = Math.random;

export const MINIMAL_DECK_FALLBACK = {
  title: "Sanctuary Tarot Offline Fallback",
  cards: [
    { id: "fallback-fool", name: "The Fool", suit: "major", number: 0, arcana: "major", upright: "Begin with courage and curiosity.", reversed: "Pause before acting on impulse.", shadowDecree: "Take one deliberate first step." },
    { id: "fallback-tower", name: "The Tower", suit: "major", number: 16, arcana: "major", upright: "A change reveals what needs rebuilding.", reversed: "Face pressure before it grows.", shadowDecree: "Protect what matters and release what cannot stand." },
    { id: "fallback-star", name: "The Star", suit: "major", number: 17, arcana: "major", upright: "Restore hope through patient care.", reversed: "Notice recovery even when confidence is low.", shadowDecree: "Choose one restorative action." },
    { id: "fallback-sun", name: "The Sun", suit: "major", number: 19, arcana: "major", upright: "Clarity supports warmth and progress.", reversed: "Let temporary strain pass before judging the whole.", shadowDecree: "Share one clear truth." },
    { id: "fallback-world", name: "The World", suit: "major", number: 21, arcana: "major", upright: "Completion gathers experience into a whole.", reversed: "Close an unfinished detail before moving on.", shadowDecree: "Mark what is complete and choose what follows." }
  ]
};

function validateDeck(data, requireFullDeck = true) {
  if (!data || !Array.isArray(data.cards) ||
      (requireFullDeck && data.cards.length !== 78) ||
      (!requireFullDeck && data.cards.length === 0)) {
    throw new TypeError("Tarot deck data must contain exactly 78 cards.");
  }
  const ids = new Set();
  for (const card of data.cards) {
    if (
      !card || typeof card.id !== "string" || ids.has(card.id) ||
      typeof card.name !== "string" || typeof card.suit !== "string" ||
      !Number.isInteger(card.number) || typeof card.arcana !== "string" ||
      typeof card.upright !== "string" || typeof card.reversed !== "string" ||
      typeof card.shadowDecree !== "string"
    ) {
      throw new TypeError("Tarot deck contains a card with missing or invalid fields.");
    }
    ids.add(card.id);
  }
  return data;
}

function parseDeckText(text) {
  return validateDeck(JSON.parse(text));
}

function seedRandom(seed) {
  let hash = 2166136261;
  for (const character of String(seed)) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function prepareReading(card, reversed) {
  return {
    ...card,
    reversedMeaning: card.reversed,
    reversed,
    meaning: reversed ? card.reversed : card.upright
  };
}

async function readCapacitorAsset() {
  const filesystem = globalThis.Capacitor?.Plugins?.Filesystem;
  if (!filesystem?.readFile) return null;
  try {
    const result = await filesystem.readFile({
      path: "diablo-sanctuary-tarot.json",
      directory: "APPLICATION",
      encoding: "utf8"
    });
    if (typeof result.data === "string") return parseDeckText(result.data);
    throw new TypeError("Capacitor returned invalid tarot deck data.");
  } catch {
    return null;
  }
}

async function readLocalAsset(path) {
  if (typeof fetch !== "function") return null;
  try {
    const response = await fetch(path);
    if (!response.ok) return null;
    return parseDeckText(await response.text());
  } catch {
    return null;
  }
}

export async function loadDeckData() {
  const localData =
    await readLocalAsset("./assets/data/diablo-sanctuary-tarot.json") ||
    await readLocalAsset("file:///android_asset/diablo-sanctuary-tarot.json") ||
    await readCapacitorAsset();
  deckData = localData || validateDeck(MINIMAL_DECK_FALLBACK, false);
  drawPile = [...deckData.cards];
  return deckData;
}

export function drawCards(count, allowReversed = true, seed) {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError("count must be a non-negative integer.");
  }
  if (count > drawPile.length) throw new RangeError("Not enough cards remain in the deck.");

  const random = seed === undefined ? randomSource : seedRandom(seed);
  const cards = [];
  for (let index = 0; index < count; index++) {
    const pickIndex = Math.floor(random() * drawPile.length);
    const [card] = drawPile.splice(Math.min(pickIndex, drawPile.length - 1), 1);
    cards.push(prepareReading(card, allowReversed && random() < 0.35));
  }
  return cards;
}

export function clarifyCard(cardId) {
  const requestedId = typeof cardId === "object" ? cardId.id || cardId.cardId : cardId;
  const anchor = deckData.cards.find(card => card.id === requestedId || card.name === requestedId);
  if (!anchor) throw new RangeError(`Unknown tarot card: ${cardId}`);
  const available = drawPile.filter(card => card.id !== anchor.id);
  if (!available.length) throw new RangeError("No cards remain to clarify this reading.");
  const [card] = available.splice(Math.floor(randomSource() * available.length), 1);
  drawPile = drawPile.filter(candidate => candidate.id !== card.id);
  const anchorReversed = typeof cardId === "object" && Boolean(cardId.reversed);
  return {
    ...prepareReading(card, randomSource() < 0.35),
    clarifies: anchor.id,
    anchor: prepareReading(anchor, anchorReversed)
  };
}

export function resetDeck(seed) {
  drawPile = [...deckData.cards];
  randomSource = seed === undefined ? Math.random : seedRandom(seed);
}

export function getRemainingCount() {
  return drawPile.length;
}
