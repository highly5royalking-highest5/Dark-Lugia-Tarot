# Dark-Lugia-Tarot
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dark Lugia & Tarot Sanctuary</title>
    <style>
        :root {
            --bg-primary: #0B0E14;
            --bg-secondary: #161B26;
            --text-primary: #F3F4F6;
            --text-secondary: #9CA3AF;
            --accent-samoon: #EF4444;
            --accent-ramoon: #3B82F6;
            --accent-apex: #A855F7;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            background-color: var(--bg-primary);
            color: var(--text-primary);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            overflow-x: hidden;
            line-height: 1.5;
        }

        /* Header & Navigation */
        header {
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            background: rgba(11, 14, 20, 0.85);
            backdrop-filter: blur(12px);
            position: sticky;
            top: 0;
            z-index: 40;
            padding: 1rem 1.5rem;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
        }

        .brand {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }

        .status-dot {
            width: 0.625rem;
            height: 0.625rem;
            border-radius: 9999px;
            background-color: #10B981;
            animation: pulse 2s infinite;
        }

        h1 {
            font-size: 0.875rem;
            font-weight: 600;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: #D1D5DB;
        }

        .tablist {
            display: flex;
            background: rgba(255, 255, 255, 0.05);
            padding: 0.25rem;
            border-radius: 0.5rem;
            border: 1px solid rgba(255, 255, 255, 0.1);
            gap: 0.25rem;
        }

        .tab-btn {
            padding: 0.375rem 0.875rem;
            font-size: 0.75rem;
            font-weight: 600;
            border-radius: 0.375rem;
            border: 1px solid transparent;
            background: transparent;
            color: var(--text-secondary);
            cursor: pointer;
            transition: all 0.2s ease;
        }

        .tab-btn:hover {
            color: #FFF;
        }

        .tab-btn.active-samoon {
            color: #F87171;
            background: rgba(239, 68, 68, 0.12);
            border-color: rgba(239, 68, 68, 0.3);
        }

        .tab-btn.active-ramoon {
            color: #60A5FA;
            background: rgba(59, 130, 246, 0.12);
            border-color: rgba(59, 130, 246, 0.3);
        }

        .tab-btn.active-apex {
            color: #C084FC;
            background: rgba(168, 85, 247, 0.15);
            border-color: rgba(168, 85, 247, 0.4);
        }

        /* Main Workspace Grid */
        main {
            flex: 1;
            display: grid;
            grid-template-columns: 1fr;
            gap: 1.5rem;
            padding: 1.5rem;
            max-width: 80rem;
            margin: 0 auto;
            width: 100%;
        }

        @media (min-width: 1024px) {
            main {
                grid-template-columns: repeat(12, 1fr);
            }
            .col-left { grid-column: span 6; }
            .col-right { grid-column: span 6; }
        }

        .panel-col {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
        }

        /* Avatar Container */
        .avatar-box {
            position: relative;
            aspect-ratio: 16 / 10;
            border-radius: 1rem;
            background: linear-gradient(135deg, #161B26, #0A0D14);
            border: 1px solid rgba(255, 255, 255, 0.1);
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem;
            transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .form-active-samoon {
            box-shadow: 0 0 50px -10px rgba(239, 68, 68, 0.25);
            border-color: rgba(239, 68, 68, 0.35);
        }

        .form-active-ramoon {
            box-shadow: 0 0 50px -10px rgba(59, 130, 246, 0.25);
            border-color: rgba(59, 130, 246, 0.35);
        }

        .form-active-apex {
            box-shadow: 0 0 50px -10px rgba(168, 85, 247, 0.35);
            border-color: rgba(168, 85, 247, 0.45);
            animation: pulse-subtle 4s infinite alternate;
        }

        @keyframes pulse-subtle {
            0% { filter: drop-shadow(0 0 10px rgba(168, 85, 247, 0.2)); }
            100% { filter: drop-shadow(0 0 25px rgba(168, 85, 247, 0.5)); }
        }

        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
        }

        .aura-bg {
            position: absolute;
            inset: 0;
            opacity: 0.2;
            pointer-events: none;
            transition: background 0.8s ease;
        }

        .lua-display {
            z-index: 10;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.75rem;
            text-align: center;
        }

        .lugia-sprite {
            width: 11rem;
            height: 11rem;
            transition: all 0.5s ease;
        }

        .lugia-title {
            font-size: 0.75rem;
            letter-spacing: 0.2em;
            font-weight: 600;
            text-transform: uppercase;
        }

        .diagnostic-bar {
            position: absolute;
            bottom: 1rem;
            left: 1rem;
            right: 1rem;
            background: rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(8px);
            border-radius: 0.5rem;
            padding: 0.625rem 0.875rem;
            border: 1px solid rgba(255, 255, 255, 0.08);
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 0.75rem;
            color: var(--text-secondary);
        }

        .deck-badge {
            font-family: monospace;
            font-size: 0.65rem;
            background: rgba(255, 255, 255, 0.08);
            padding: 0.15rem 0.5rem;
            border-radius: 0.25rem;
            color: #E5E7EB;
        }

        /* Cards & Synthesis Panels */
        .card-panel {
            background: rgba(22, 27, 38, 0.6);
            backdrop-filter: blur(12px);
            border-radius: 1rem;
            padding: 1.5rem;
            border: 1px solid rgba(255, 255, 255, 0.1);
            display: flex;
            flex-direction: column;
            gap: 1rem;
        }

        .panel-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid rgba(255, 255, 255, 0.06);
            padding-bottom: 0.75rem;
        }

        .panel-title {
            font-size: 0.75rem;
            font-weight: 600;
            letter-spacing: 0.06em;
            color: var(--text-secondary);
            text-transform: uppercase;
        }

        .mode-tag {
            font-size: 0.65rem;
            font-family: monospace;
            background: rgba(168, 85, 247, 0.12);
            color: #C084FC;
            padding: 0.15rem 0.5rem;
            border-radius: 0.25rem;
            border: 1px solid rgba(168, 85, 247, 0.25);
        }

        .synthesis-output {
            font-size: 0.875rem;
            color: #D1D5DB;
            line-height: 1.6;
        }

        .btn-group {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
        }

        .btn-sub {
            padding: 0.35rem 0.75rem;
            font-size: 0.7rem;
            font-weight: 500;
            border-radius: 0.375rem;
            background: rgba(255, 255, 255, 0.05);
            color: var(--text-secondary);
            border: 1px solid rgba(255, 255, 255, 0.08);
            cursor: pointer;
            transition: all 0.2s ease;
        }

        .btn-sub:hover {
            background: rgba(255, 255, 255, 0.1);
            color: #FFF;
        }

        .btn-sub.active {
            background: rgba(255, 255, 255, 0.12);
            color: #FFF;
            border-bottom: 2px solid var(--accent-apex);
        }

        /* 3-Card Spread Grid */
        .spread-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 0.875rem;
            flex: 1;
            transition: all 0.3s ease;
        }

        .spread-grid.triptych-on {
            gap: 0.25rem;
        }

        .card-slot {
            position: relative;
            aspect-ratio: 3 / 5;
            border-radius: 0.75rem;
            background: rgba(255, 255, 255, 0.02);
            border: 1px dashed rgba(255, 255, 255, 0.15);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: space-between;
            padding: 0.75rem;
            cursor: pointer;
            text-align: center;
            transition: all 0.25s ease;
        }

        .spread-grid.triptych-on .card-slot {
            border-radius: 0.25rem;
        }

        .card-slot:hover {
            background: rgba(255, 255, 255, 0.05);
            border-color: rgba(255, 255, 255, 0.3);
            transform: translateY(-2px);
        }

        .card-slot.drawn {
            border-style: solid;
            background: linear-gradient(180deg, rgba(30, 36, 51, 0.9), rgba(15, 19, 28, 0.95));
            border-color: rgba(168, 85, 247, 0.4);
        }

        .slot-label {


font-size: 0.65rem;
text-transform: uppercase;
letter-spacing: 0.1em;
color: var(--text-secondary);
}
.card-name {
font-size: 0.8rem;
font-weight: 700;
color: #F9FAFB;
}
.card-orientation {
font-size: 0.65rem;
padding: 0.1rem 0.4rem;
border-radius: 0.25rem;
background: rgba(255, 255, 255, 0.08);
color: #D1D5DB;
}
.reversed-art {
transform: rotate(180deg);
}
textarea {
width: 100%;
min-height: 4.5rem;
background: rgba(0, 0, 0, 0.3);
border: 1px solid rgba(255, 255, 255, 0.1);
border-radius: 0.5rem;
padding: 0.625rem;
color: var(--text-primary);
font-family: inherit;
font-size: 0.8rem;
resize: vertical;
}
textarea:focus {
outline: none;
border-color: var(--accent-apex);
}


Dark Lugia & Tarot Sanctuary
SAMOON (Red)
RAMOON (Blue)
APEX MOON

SAMOON // EMBODIMENT OF WRATH
Sync Form to Spread: ENGAGED
DIABLO TAROT

Synthesis Engine Readout
OFFLINE READY
Click any slot in the 3-Card Spread to draw a card or synthesize your reading.
Diablo Tarot
Shadow Oracle
Draw All 3
Reset Spread

Active Spread (3-Card Layout)
Triptych View: OFF
Past
+ Draw Card
Empty


Present
+ Draw Card
Empty


Future
+ Draw Card
Empty

Sanctuary Reading Notes (Auto-Saved)
const FORMS = {
samoon: {
title: "SAMOON // EMBODIMENT OF WRATH",
color: "#EF4444",
textColor: "#F87171",
aura: "radial-gradient(circle, rgba(239,68,68,0.45) 0%, transparent 70%)",
lens: "Crimson Wrath lens highlights raw action, shadow confrontation, and breaking stagnation."
},
ramoon: {
title: "RAMOON // ABYSSAL TIDE",
color: "#3B82F6",
textColor: "#60A5FA",
aura: "radial-gradient(circle, rgba(59,130,246,0.45) 0%, transparent 70%)",
lens: "Abyssal Tide lens reveals hidden intuition, emotional undercurrents, and subconscious memory."
},
apex: {
title: "APEX MOON // ECLIPSE SOVEREIGN",
color: "#A855F7",
textColor: "#C084FC",
aura: "radial-gradient(circle, rgba(168,85,247,0.5) 0%, transparent 70%)",
lens: "Eclipse Sovereign lens unifies dualities into total spiritual clarity and destiny alignment."
}
};
const DECKS = {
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
let state = {
form: "samoon",
deck: "diablo",
triptych: false,
spread: { Past: null, Present: null, Future: null },
notes: ""
};
function loadState() {
const saved = localStorage.getItem("darkLugiaSanctuary");
if (saved) {
try { state = { ...state, ...JSON.parse(saved) }; } catch (e) {}
}
document.getElementById("reading-notes").value = state.notes || "";
switchForm(state.form, false);
setDeck(state.deck, false);
applyTriptychUI();
renderSpread();
}
function saveState() {
state.notes = document.getElementById("reading-notes").value;
localStorage.setItem("darkLugiaSanctuary", JSON.stringify(state));
}
function switchForm(formKey, persist = true) {
state.form = formKey;
const cfg = FORMS[formKey];
["samoon", "ramoon", "apex"].forEach(k => {
const btn = document.getElementById(tab-${k});
btn.className = "tab-btn" + (k === formKey ?  active-${k} : "");
});
const container = document.getElementById("avatar-container");
container.className = avatar-box form-active-${formKey};
document.getElementById("aura-bg").style.background = cfg.aura;
const titleEl = document.getElementById("lugia-title");
titleEl.textContent = cfg.title;
titleEl.style.color = cfg.textColor;
const svg = document.getElementById("lugia-svg");
svg.querySelectorAll("path").forEach(p => p.setAttribute("stroke", cfg.color));
svg.querySelectorAll("polygon").forEach(p => p.setAttribute("fill", cfg.color));
updateSynthesis();
if (persist) saveState();
}
function setDeck(deckKey, persist = true) {
state.deck = deckKey;
document.getElementById("btn-diablo").classList.toggle("active", deckKey === "diablo");
document.getElementById("btn-shadow").classList.toggle("active", deckKey === "shadow");
document.getElementById("active-deck-badge").textContent = deckKey === "diablo" ? "DIABLO TAROT" : "SHADOW ORACLE";
updateSynthesis();
if (persist) saveState();
}
function drawSlot(slotName) {
const pool = DECKS[state.deck];
const usedNames = Object.values(state.spread).filter(Boolean).map(c => c.name);
const available = pool.filter(c => !usedNames.includes(c.name));
const source = available.length ? available : pool;
const pick = source[Math.floor(Math.random() * source.length)];
const reversed = Math.random() < 0.35;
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
["Past", "Present", "Future"].forEach(slot => drawSlot(slot));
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
function applyTriptychUI() {
const grid = document.getElementById("spread-slots");
const btn = document.getElementById("triptych-toggle");
grid.classList.toggle("triptych-on", state.triptych);
btn.textContent = Triptych View: ${state.triptych ? "ON" : "OFF"};
}
function renderSpread() {
["Past", "Present", "Future"].forEach(slot => {
const el = document.getElementById(slot-${slot});
const card = state.spread[slot];
if (!card) {
el.className = "card-slot";
el.innerHTML = <span class="slot-label">${slot}</span> <span class="card-name">+ Draw Card</span> <span class="card-orientation">Empty</span>;
} else {
el.className = "card-slot drawn";
el.innerHTML = <span class="slot-label">${slot}</span> <div> <div class="${card.reversed ? 'reversed-art' : ''}" style="font-size:1.4rem; margin-bottom:0.35rem;">🌙</div> <div class="card-name">${card.name}</div> </div> <span class="card-orientation">${card.reversed ? "Reversed" : "Upright"}</span>;
}
});
}
function updateSynthesis() {
const out = document.getElementById("synthesis-text");
const active = ["Past", "Present", "Future"]
.map(s => state.spread[s] ? <strong>${s} (${state.spread[s].name}):</strong> ${state.spread[s].meaning} : null)
.filter(Boolean);
if (!active.length) {
out.innerHTML = ${FORMS[state.form].lens} Click any slot in the 3-Card Spread to begin.;
return;
}
out.innerHTML = <div style="margin-bottom:0.5rem; color:#9CA3AF;"><em>${FORMS[state.form].lens}</em></div> + active.join("
");
}
loadState();
