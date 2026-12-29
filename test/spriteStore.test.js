import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createSpriteController,
  getStageForOrientation,
  LUGIA_FORMS,
  playAttackAnimation,
  setForm
} from "../src/spriteStore.js";

test("sprite form aliases map to the expected local assets and available attacks", () => {
  assert.equal(setForm("SAMOON").id, "red_lugia");
  assert.equal(LUGIA_FORMS.SAMOON.src, "./assets/sprites/samoon.png");
  assert.equal(setForm("ramoon").id, "blue_lugia");
  assert.equal(LUGIA_FORMS.RAMOON.src, "./assets/sprites/ramoon.png");
  assert.equal(setForm("DARK_SHADOW_APEX_MOON").id, "shadow_lugia");
  assert.equal(LUGIA_FORMS.DARK_SHADOW_APEX_MOON.src, "./assets/sprites/dark-shadow-apex-moon.png");
  assert.equal(playAttackAnimation("shadow-ball"), "shadow-ball");
  assert.equal(setForm("DARK_SHADOW_APEX_MOON").id, "shadow_lugia");
});

test("orientation selects hurt or a suit-specific animation state", () => {
  assert.equal(getStageForOrientation(true, "wands"), "hurt");
  assert.equal(getStageForOrientation(false, "wands"), "movement");
  assert.equal(getStageForOrientation(false, "swords"), "special-attack");
  assert.equal(getStageForOrientation(false, "cups"), "idle");
  assert.equal(getStageForOrientation(false, "pentacles"), "asleep");
});

test("sprite controller exposes form, attack, and orientation actions", () => {
  const classes = new Set();
  const attributes = {};
  const styleProperties = {};
  const element = {
    dataset: {},
    style: { setProperty: (key, value) => { styleProperties[key] = value; } },
    classList: {
      add: (...names) => names.forEach(name => classes.add(name)),
      remove: (...names) => names.forEach(name => classes.delete(name))
    },
    setAttribute: (key, value) => { attributes[key] = value; }
  };
  const controller = createSpriteController(element);
  controller.setForm("RAMOON");
  assert.equal(element.dataset.lugiaForm, "blue_lugia");
  controller.setOrientation(false, "swords");
  assert.equal(classes.has("sprite-special-attack"), true);
  controller.playAttack("thunderbolt");
  assert.equal(element.dataset.attack, "thunderbolt");
  assert.equal(attributes.role, "img");
  assert.ok(styleProperties["--lugia-sprite"]);
});
