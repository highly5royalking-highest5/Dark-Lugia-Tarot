import { createSpriteAnimator } from "./spriteAnimator.js";

export const LUGIA_FORMS = {
  SAMOON: {
    id: "red_lugia",
    label: "SAMOON",
    src: "./assets/sprites/samoon.png",
    attacks: ["shadow-ball", "ember-pulse"]
  },
  RAMOON: {
    id: "blue_lugia",
    label: "RAMOON",
    src: "./assets/sprites/ramoon.png",
    attacks: ["hydro-surge", "thunderbolt"]
  },
  DARK_SHADOW_APEX_MOON: {
    id: "shadow_lugia",
    label: "DARK SHADOW APEX MOON",
    src: "./assets/sprites/dark-shadow-apex-moon.png",
    attacks: ["shadow-ball", "thunderbolt", "atomic-blast", "psychic"]
  }
};

const FORM_ALIASES = {
  samoon: "SAMOON",
  red_lugia: "SAMOON",
  ramoon: "RAMOON",
  blue_lugia: "RAMOON",
  apex: "DARK_SHADOW_APEX_MOON",
  dark_shadow_apex_moon: "DARK_SHADOW_APEX_MOON",
  shadow_lugia: "DARK_SHADOW_APEX_MOON"
};
const ANIMATION_CLASSES = [
  "sprite-idle",
  "sprite-movement",
  "sprite-special-attack",
  "sprite-hurt",
  "sprite-asleep",
  "attack-shadow-ball",
  "attack-thunderbolt",
  "attack-atomic-blast",
  "attack-psychic",
  "attack-ember-pulse",
  "attack-hydro-surge"
];
const SPECIAL_ATTACKS = new Set(["atomic-blast", "psychic"]);
const SUIT_STAGES = {
  wands: "movement",
  cups: "idle",
  swords: "special-attack",
  pentacles: "asleep"
};

let defaultStage = null;
let activeForm = LUGIA_FORMS.DARK_SHADOW_APEX_MOON;
let injectedStyles = false;
const canvasAnimators = new WeakMap();
const stageFrameConfigs = new WeakMap();

function normalizeFormKey(formKey) {
  return FORM_ALIASES[String(formKey).toLowerCase()] || formKey;
}

function ensureStyles(stageEl) {
  if (injectedStyles || !stageEl?.ownerDocument) return;
  const style = stageEl.ownerDocument.createElement("style");
  style.textContent = `
    .sprite-stage {
      position: relative;
      width: 180px;
      height: 140px;
      overflow: hidden;
      background-color: transparent;
      background-repeat: no-repeat;
      background-size: 500% 500%;
      image-rendering: pixelated;
    }
    .sprite-stage.sprite-fallback {
      border-radius: 50%;
      background-image: radial-gradient(ellipse at 50% 58%, #f6eaff 0 8%, #9c6bdb 18%, #502070 46%, transparent 72%);
      filter: drop-shadow(0 0 10px #9c6bdb);
    }
    .sprite-stage.sprite-fallback::after {
      content: "";
      position: absolute;
      inset: 20% 28%;
      border: 2px solid rgba(240, 220, 255, .8);
      border-radius: 48% 48% 42% 42%;
      transform: skewY(-10deg);
      box-shadow: 0 0 12px rgba(211, 170, 255, .8);
    }
    .sprite-stage.sprite-idle { background-position: 0% 0%; }
    .sprite-stage.sprite-movement { animation: lugia-movement .48s steps(4) infinite; }
    .sprite-stage.sprite-special-attack { animation: lugia-special .58s steps(4) 1; }
    .sprite-stage.sprite-hurt { background-position: 0% 75%; animation: lugia-hurt .24s steps(2) 2; }
    .sprite-stage.sprite-asleep { background-position: 0% 100%; }
    @keyframes lugia-movement {
      from { background-position: 0% 25%; }
      to { background-position: 100% 25%; }
    }
    @keyframes lugia-special {
      from { background-position: 0% 50%; }
      to { background-position: 100% 50%; }
    }
    @keyframes lugia-hurt {
      from { background-position: 0% 75%; }
      to { background-position: 100% 75%; }
    }
    .sprite-stage.attack-shadow-ball,
    .sprite-stage.attack-thunderbolt,
    .sprite-stage.attack-atomic-blast,
    .sprite-stage.attack-psychic,
    .sprite-stage.attack-ember-pulse,
    .sprite-stage.attack-hydro-surge { filter: drop-shadow(0 0 12px #c48bff); }
    @media (prefers-reduced-motion: reduce) {
      .sprite-stage { animation: none !important; }
    }
  `;
  stageEl.ownerDocument.head.append(style);
  injectedStyles = true;
}

function setStageFrame(stageEl, animation) {
  if (!stageEl) return;
  const animator = canvasAnimators.get(stageEl);
  if (animator) {
    const state = animation === "special-attack" ? "special" :
      animation === "movement" ? "attack" : animation;
    animator.playState(state);
    return;
  }
  ensureStyles(stageEl);
  stageEl.classList.add("sprite-stage");
  for (const className of ANIMATION_CLASSES) stageEl.classList.remove(className);
  stageEl.classList.add(`sprite-${animation}`);
  stageEl.setAttribute("role", "img");
  stageEl.setAttribute("aria-label", `${activeForm.label} ${animation.replace("-", " ")}`);
}

function loadSprite(stageEl, form) {
  if (!stageEl || typeof Image === "undefined") return;
  const image = new Image();
  image.onload = () => {
    if (stageEl.dataset.lugiaForm !== form.id) return;
    if (stageEl.tagName?.toLowerCase() === "canvas") {
      const frameConfig = stageFrameConfigs.get(stageEl);
      if (!frameConfig) {
        drawCanvasFallback(stageEl);
        return;
      }
      canvasAnimators.get(stageEl)?.destroy();
      canvasAnimators.set(stageEl, createSpriteAnimator(stageEl, image, frameConfig));
      return;
    }
    stageEl.classList.remove("sprite-fallback");
    stageEl.style.backgroundImage = `url("${form.src}")`;
    stageEl.style.setProperty("--lugia-sprite", `url("${form.src}")`);
    setStageFrame(stageEl, "idle");
  };
  image.onerror = () => {
    if (stageEl.dataset.lugiaForm !== form.id) return;
    if (stageEl.tagName?.toLowerCase() === "canvas") {
      drawCanvasFallback(stageEl);
      return;
    }
    stageEl.style.backgroundImage = "";
    stageEl.classList.add("sprite-fallback");
    setStageFrame(stageEl, "idle");
  };
  image.src = form.src;
}

function drawCanvasFallback(canvas) {
  const context = canvas.getContext("2d");
  const glow = context.createRadialGradient(
    canvas.width / 2, canvas.height / 2, 2,
    canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) / 2
  );
  glow.addColorStop(0, "rgba(240, 220, 255, 0.95)");
  glow.addColorStop(0.35, "rgba(156, 107, 219, 0.75)");
  glow.addColorStop(1, "rgba(80, 32, 112, 0)");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = glow;
  context.fillRect(0, 0, canvas.width, canvas.height);
}

export function setForm(formKey, stageEl = defaultStage) {
  const normalizedKey = normalizeFormKey(formKey);
  activeForm = LUGIA_FORMS[normalizedKey] || LUGIA_FORMS.DARK_SHADOW_APEX_MOON;
  if (stageEl) {
    defaultStage = stageEl;
    stageEl.dataset.lugiaForm = activeForm.id;
    stageEl.style.setProperty("--lugia-sprite", `url("${activeForm.src}")`);
    loadSprite(stageEl, activeForm);
    setStageFrame(stageEl, "idle");
  }
  return activeForm;
}

export function playAttackAnimation(attackType, stageEl = defaultStage) {
  const attack = String(attackType || "psychic").toLowerCase();
  const supported = activeForm.attacks.includes(attack) ? attack : activeForm.attacks.at(-1);
  if (!stageEl) return supported;

  const canvasAnimator = canvasAnimators.get(stageEl);
  if (canvasAnimator) {
    canvasAnimator.playState(SPECIAL_ATTACKS.has(supported) ? "special" : "attack");
    return supported;
  }
  ensureStyles(stageEl);
  for (const className of ANIMATION_CLASSES) stageEl.classList.remove(className);
  const animation = SPECIAL_ATTACKS.has(supported) ? "special-attack" : "movement";
  stageEl.classList.add(`sprite-${animation}`, `attack-${supported}`);
  stageEl.dataset.attack = supported;
  return supported;
}

export function getStageForOrientation(isReversed, cardSuit) {
  if (isReversed) return "hurt";
  return SUIT_STAGES[String(cardSuit || "").toLowerCase()] || "idle";
}

export function createSpriteController(stageEl, { frameConfig } = {}) {
  defaultStage = stageEl;
  if (frameConfig) stageFrameConfigs.set(stageEl, frameConfig);
  ensureStyles(stageEl);
  const controllerSetForm = formKey => setForm(formKey, stageEl);
  const controllerPlayAttackAnimation = attackType => playAttackAnimation(attackType, stageEl);
  return {
    setForm: controllerSetForm,
    playAttack: controllerPlayAttackAnimation,
    playAttackAnimation: controllerPlayAttackAnimation,
    setOrientation: (isReversed, cardSuit) => setStageFrame(stageEl, getStageForOrientation(isReversed, cardSuit)),
    getActiveForm: () => activeForm
  };
}
