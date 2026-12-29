const SHADOW_LUGIA_RULE =
  "For Shadow Lugia, read each position through restraint, shadow integration, and deliberate choice; a reversed card signals pressure to examine, not an evil fate.";

const SPREADS = {
  daily: {
    id: "daily",
    name: "Daily Decree",
    positions: [
      {
        name: "Daily Decree",
        upright: "Read as the clearest action or strength available today.",
        reversed: "Read as the pressure, delay, or inner resistance to address today."
      }
    ]
  },
  triad: {
    id: "triad",
    name: "Past / Present / Future",
    positions: [
      { name: "Past", upright: "A foundation or influence carried forward.", reversed: "A past pattern still asking for release." },
      { name: "Present", upright: "The active resource or choice in this moment.", reversed: "The present challenge that needs attention." },
      { name: "Future", upright: "A likely direction if current energy continues.", reversed: "A risk to redirect before it develops." }
    ]
  },
  abyss: {
    id: "abyss",
    name: "Situation / Shadow / Decree",
    positions: [
      { name: "Situation", upright: "The visible conditions and available strengths.", reversed: "The strain or imbalance shaping events." },
      { name: "Shadow", upright: "A hidden resource ready to be integrated.", reversed: "An avoided fear, cost, or pattern to confront." },
      { name: "Decree", upright: "A grounded action that advances the situation.", reversed: "A harmful impulse or approach to refuse." }
    ]
  },
  clarifying: {
    id: "clarifying",
    name: "Anchor + Clarifier",
    positions: [
      { name: "Anchor", upright: "The central force or lesson, such as a sudden disruption.", reversed: "The resistance or unfinished impact around the central force." },
      { name: "Clarifier", upright: "What can support understanding and a constructive response.", reversed: "What complicates the response or must be released." }
    ]
  },
  "celtic-lite": {
    id: "celtic-lite",
    name: "Celtic Lite",
    positions: [
      { name: "Anchor", upright: "The core situation and its strongest resource.", reversed: "The core tension or instability." },
      { name: "Obstacle", upright: "A challenge that can be met directly.", reversed: "A barrier intensified by avoidance or imbalance." },
      { name: "Hidden Truth", upright: "A quiet influence or insight not yet fully seen.", reversed: "A concealed pressure that needs honest attention." },
      { name: "Action", upright: "A useful step aligned with the reading.", reversed: "An action to delay, revise, or avoid." },
      { name: "Outcome", upright: "A possible result if the advice is followed.", reversed: "A likely complication if current patterns persist." }
    ]
  }
};

export function getSpread(spreadId) {
  const spread = SPREADS[spreadId];
  if (!spread) throw new RangeError(`Unknown spread: ${spreadId}`);
  return {
    ...spread,
    positions: spread.positions.map(position => ({ ...position }))
  };
}

export function formatSpreadReading(spreadId, drawnCards) {
  const spread = getSpread(spreadId);
  if (!Array.isArray(drawnCards)) throw new TypeError("drawnCards must be an array.");
  const lines = [spread.name];

  spread.positions.forEach((position, index) => {
    const card = drawnCards[index];
    if (!card) return;
    const reversed = Boolean(card.reversed);
    const orientationNote = reversed ? position.reversed : position.upright;
    const meaning = card.meaning || (reversed ? card.reversedMeaning : card.upright);
    lines.push(`${position.name}: ${card.name} (${reversed ? "Reversed" : "Upright"})`);
    if (meaning) lines.push(`Meaning: ${meaning}`);
    if (card.shadowDecree) lines.push(`Shadow Decree: ${card.shadowDecree}`);
    lines.push(`Position: ${orientationNote}`);
  });

  lines.push(SHADOW_LUGIA_RULE);
  return lines.join("\n");
}
