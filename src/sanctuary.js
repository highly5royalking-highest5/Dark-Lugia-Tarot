export const SLOTS = ["Past", "Present", "Future"];

export const FORMS = {
  samoon: {
    title: "SAMOON // EMBODIMENT OF WRATH",
    color: "#EF4444",
    lens: "Crimson Wrath lens highlights raw action, shadow confrontation, and breaking stagnation."
  },
  ramoon: {
    title: "RAMOON // ABYSSAL TIDE",
    color: "#3B82F6",
    lens: "Abyssal Tide lens reveals hidden intuition, emotional undercurrents, and subconscious memory."
  },
  apex: {
    title: "APEX MOON // ECLIPSE SOVEREIGN",
    color: "#A855F7",
    lens: "Eclipse Sovereign lens unifies dualities into total spiritual clarity and destiny alignment."
  }
};

export const DECKS = {
  diablo: [
    { name: "0. The Abyssal Fool", up: "Leap into the unknown shadow without fear.", rev: "Reckless hesitation holding back transformation." },
    { name: "I. The Shadow Weaver", up: "Channeling dark willpower into tangible creation.", rev: "Scattered energy or illusion." },
    { name: "XIII. Eclipse Rebirth", up: "Necessary ending clearing space for Apex evolution.", rev: "Clinging to an outdated cycle." },
    { name: "XV. The Obsidian Chain", up: "Confronting hidden desires and reclaiming power.", rev: "Breaking free from self-imposed limits." },
    { name: "XVI. Shattered Spire", up: "Sudden breakthrough destroying false foundations.", rev: "Resisting inevitable structural change." },
    { name: "XVIII. Blood Moon", up: "Heightened psychic vision through deep mystery.", rev: "Confusion lifting as truth surfaces." }
  ],
  shadow: [
    { name: "Aeroblast Surge", up: "Decisive force clearing all obstacles in your path.", rev: "Suppressed voice needing release." },
    { name: "Whirlpool Sanctuary", up: "Stillness within chaos; retreat to recharge.", rev: "Feeling overwhelmed by external noise." },
    { name: "Silver Wing", up: "Protection and guidance across uncharted skies.", rev: "Doubting your own inner compass." },
    { name: "Shadow Storm", up: "Purging stagnant energy through intensity.", rev: "Lingering tension after a conflict." },
    { name: "Lunar Tide", up: "Trusting cyclical timing and natural flow.", rev: "Forcing an outcome before its season." },
    { name: "Void Mirror", up: "What you see in others reflects your own latent strength.", rev: "Projection clouding clear judgment." }
  ]
};

const STORAGE_KEY = "darkLugiaSanctuary";

class InvalidSavedStateError extends Error {}

function initialState() {
  return {
    form: "samoon",
    deck: "diablo",
    triptych: false,
    spread: { Past: null, Present: null, Future: null },
    notes: ""
  };
}

function normalizeState(saved) {
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
    throw new InvalidSavedStateError("Saved reading must be an object.");
  }

  const state = initialState();
  if (Object.hasOwn(FORMS, saved.form)) state.form = saved.form;
  if (Object.hasOwn(DECKS, saved.deck)) state.deck = saved.deck;
  if (typeof saved.triptych === "boolean") state.triptych = saved.triptych;
  if (typeof saved.notes === "string") state.notes = saved.notes;

  if (saved.spread && typeof saved.spread === "object" && !Array.isArray(saved.spread)) {
    for (const slot of SLOTS) {
      const card = saved.spread[slot];
      if (!card || typeof card !== "object" || typeof card.name !== "string" || typeof card.reversed !== "boolean") continue;
      const deck = DECKS[card.deck];
      const definition = deck?.find(candidate => candidate.name === card.name);
      if (!definition) continue;
      state.spread[slot] = {
        name: definition.name,
        reversed: card.reversed,
        meaning: card.reversed ? definition.rev : definition.up,
        deck: card.deck
      };
    }
  }
  return state;
}

function requiredElement(document, id) {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing required element: #${id}`);
  return element;
}

export function createSanctuary(document, storage, random = Math.random) {
  let state = initialState();
  const slots = Object.fromEntries(SLOTS.map(slot => [slot, requiredElement(document, `slot-${slot}`)]));
  const triptychToggle = requiredElement(document, "triptych-toggle");
  const spreadGrid = requiredElement(document, "spread-slots");
  const notes = requiredElement(document, "reading-notes");
  const status = requiredElement(document, "status-text");
  const synthesis = requiredElement(document, "synthesis-text");

  function saveState() {
    state.notes = notes.value;
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function updateSynthesis() {
    const readings = SLOTS
      .filter(slot => state.spread[slot])
      .map(slot => `${slot} (${state.spread[slot].name}): ${state.spread[slot].meaning}`);
    synthesis.textContent = readings.length
      ? `${FORMS[state.form].lens}\n${readings.join("\n")}`
      : `${FORMS[state.form].lens} Click any slot in the 3-Card Spread to begin.`;
  }

  function renderSpread() {
    for (const slot of SLOTS) {
      const card = state.spread[slot];
      const element = slots[slot];
      element.className = card ? "card-slot drawn" : "card-slot";
      element.textContent = card
        ? `${slot}\n${card.name}\n${card.reversed ? "Reversed" : "Upright"}`
        : `${slot}\n+ Draw Card\nEmpty`;
      element.setAttribute("aria-label", card
        ? `${slot}: ${card.name}, ${card.reversed ? "reversed" : "upright"}`
        : `${slot}: draw card`);
    }
  }

  function applyTriptychUI() {
    spreadGrid.classList.toggle("triptych-on", state.triptych);
    triptychToggle.textContent = `Triptych View: ${state.triptych ? "ON" : "OFF"}`;
    triptychToggle.setAttribute("aria-pressed", String(state.triptych));
  }

  function switchForm(formKey, persist = true) {
    if (!Object.hasOwn(FORMS, formKey)) throw new RangeError(`Unknown form: ${formKey}`);
    state.form = formKey;
    for (const key of Object.keys(FORMS)) {
      const button = requiredElement(document, `tab-${key}`);
      button.setAttribute("aria-pressed", String(key === formKey));
    }
    requiredElement(document, "lugia-title").textContent = FORMS[formKey].title;
    updateSynthesis();
    if (persist) saveState();
  }

  function setDeck(deckKey, persist = true) {
    if (!Object.hasOwn(DECKS, deckKey)) throw new RangeError(`Unknown deck: ${deckKey}`);
    state.deck = deckKey;
    requiredElement(document, "btn-diablo").setAttribute("aria-pressed", String(deckKey === "diablo"));
    requiredElement(document, "btn-shadow").setAttribute("aria-pressed", String(deckKey === "shadow"));
    requiredElement(document, "active-deck-badge").textContent =
      deckKey === "diablo" ? "DIABLO TAROT" : "SHADOW ORACLE";
    updateSynthesis();
    if (persist) saveState();
  }

  function drawSlot(slotName) {
    if (!SLOTS.includes(slotName)) throw new RangeError(`Unknown spread slot: ${slotName}`);
    const pool = DECKS[state.deck];
    const usedNames = SLOTS
      .filter(slot => slot !== slotName && state.spread[slot])
      .map(slot => state.spread[slot].name);
    const available = pool.filter(card => !usedNames.includes(card.name));
    const source = available.length ? available : pool;
    const pick = source[Math.min(source.length - 1, Math.floor(random() * source.length))];
    const reversed = random() < 0.35;
    state.spread[slotName] = {
      name: pick.name,
      reversed,
      meaning: reversed ? pick.rev : pick.up,
      deck: state.deck
    };
    renderSpread();
    updateSynthesis();
    saveState();
  }

  function drawFullSpread() {
    for (const slot of SLOTS) {
      const pool = DECKS[state.deck];
      const usedNames = SLOTS
        .filter(other => other !== slot && state.spread[other])
        .map(other => state.spread[other].name);
      const available = pool.filter(card => !usedNames.includes(card.name));
      const source = available.length ? available : pool;
      const pick = source[Math.min(source.length - 1, Math.floor(random() * source.length))];
      const reversed = random() < 0.35;
      state.spread[slot] = {
        name: pick.name,
        reversed,
        meaning: reversed ? pick.rev : pick.up,
        deck: state.deck
      };
    }
    renderSpread();
    updateSynthesis();
    saveState();
  }

  function clearSpread() {
    state.spread = { Past: null, Present: null, Future: null };
    renderSpread();
    updateSynthesis();
    saveState();
  }

  function toggleTriptych() {
    state.triptych = !state.triptych;
    applyTriptychUI();
    saveState();
  }

  function loadState() {
    state = initialState();
    const saved = storage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        state = normalizeState(JSON.parse(saved));
        status.textContent = "";
      } catch (error) {
        if (!(error instanceof SyntaxError) && !(error instanceof InvalidSavedStateError)) throw error;
        status.textContent = "Saved reading could not be loaded. A fresh reading has been started.";
      }
    } else {
      status.textContent = "";
    }
    notes.value = state.notes;
    switchForm(state.form, false);
    setDeck(state.deck, false);
    applyTriptychUI();
    renderSpread();
    updateSynthesis();
  }

  function initialize() {
    for (const key of Object.keys(FORMS)) {
      requiredElement(document, `tab-${key}`).addEventListener("click", () => switchForm(key));
    }
    requiredElement(document, "btn-diablo").addEventListener("click", () => setDeck("diablo"));
    requiredElement(document, "btn-shadow").addEventListener("click", () => setDeck("shadow"));
    requiredElement(document, "draw-all").addEventListener("click", drawFullSpread);
    requiredElement(document, "reset-spread").addEventListener("click", clearSpread);
    triptychToggle.addEventListener("click", toggleTriptych);
    notes.addEventListener("input", saveState);
    for (const slot of SLOTS) {
      slots[slot].addEventListener("click", () => drawSlot(slot));
    }
    loadState();
    return api;
  }

  const api = {
    applyTriptychUI,
    clearSpread,
    drawFullSpread,
    drawSlot,
    getState: () => ({ ...state, spread: { ...state.spread } }),
    initialize,
    loadState,
    renderSpread,
    saveState,
    setDeck,
    switchForm,
    toggleTriptych,
    updateSynthesis
  };
  return api;
}
