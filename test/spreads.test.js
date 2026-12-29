import assert from "node:assert/strict";
import { test } from "node:test";
import { formatSpreadReading, getSpread } from "../src/spreads.js";

test("all requested spreads expose position-specific upright and reversed notes", () => {
  const expected = {
    daily: ["Daily Decree"],
    triad: ["Past", "Present", "Future"],
    abyss: ["Situation", "Shadow", "Decree"],
    clarifying: ["Anchor", "Clarifier"],
    "celtic-lite": ["Anchor", "Obstacle", "Hidden Truth", "Action", "Outcome"]
  };
  for (const [id, names] of Object.entries(expected)) {
    const spread = getSpread(id);
    assert.deepEqual(spread.positions.map(position => position.name), names);
    assert.ok(spread.positions.every(position => position.upright && position.reversed));
  }
});

test("formatted readings apply Shadow Lugia framing and card orientation", () => {
  const reading = formatSpreadReading("clarifying", [
    { name: "The Tower", reversed: false, meaning: "A change reveals what needs rebuilding.", shadowDecree: "Protect what matters." },
    { name: "The Moon", reversed: true, meaning: "Recovery needs attention.", shadowDecree: "Separate what is known from feared." }
  ]);
  assert.match(reading, /Anchor: The Tower \(Upright\)/);
  assert.match(reading, /Clarifier: The Moon \(Reversed\)/);
  assert.match(reading, /Shadow Decree: Protect what matters/);
  assert.match(reading, /Shadow Decree: Separate what is known from feared/);
  assert.match(reading, /For Shadow Lugia/);
});
