import { MOODS } from "../../lib/constants.js";

export function moodOf(id) {
  return MOODS.find((m) => m.id === id) || MOODS[1];
}

export function MoodChip(id) {
  const m = moodOf(id);
  return `<span class="mood-chip">${m.emoji} ${m.label}</span>`;
}

export function MoodSelector(selected) {
  return `
  <div class="flex flex-wrap gap-2" id="moodSelector">
    ${MOODS.map((m) => `
      <button type="button" class="mood-chip ${selected === m.id ? "selected" : ""}" data-mood="${m.id}" aria-pressed="${selected === m.id}">
        ${m.emoji} ${m.label}
      </button>`).join("")}
  </div>`;
}
