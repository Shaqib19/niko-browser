'use strict';

// Pure geometry and ordering helpers for the main process.

const SPLIT_GAP = 8;
const MIN_SPLIT_RATIO = 0.3;
const MAX_SPLIT_RATIO = 0.7;

// The trusted UI reports where web content should sit. Clamp it to the window.
function clampContentBounds(bounds, windowWidth, windowHeight) {
  const values = [bounds?.x, bounds?.y, bounds?.width, bounds?.height];
  if (!values.every(Number.isFinite)) return null;
  const clamp = (value, max) => Math.max(0, Math.min(Math.round(value), Math.max(0, max)));
  const x = clamp(bounds.x, windowWidth);
  const y = clamp(bounds.y, windowHeight);
  return { x, y, width: clamp(bounds.width, windowWidth - x), height: clamp(bounds.height, windowHeight - y) };
}

function clampSplitRatio(ratio) {
  return Number.isFinite(ratio) ? Math.max(MIN_SPLIT_RATIO, Math.min(ratio, MAX_SPLIT_RATIO)) : 0.5;
}

function splitBounds(area, ratio) {
  const usable = Math.max(0, area.width - SPLIT_GAP);
  const left = Math.floor(usable * clampSplitRatio(ratio));
  return [
    { x: area.x, y: area.y, width: left, height: area.height },
    { x: area.x + left + SPLIT_GAP, y: area.y, width: usable - left, height: area.height },
  ];
}

// Moves the dragged item to the target's position, in either direction.
function moveById(items, draggedId, targetId) {
  const from = items.findIndex((item) => item.id === draggedId);
  const to = items.findIndex((item) => item.id === targetId);
  if (from < 0 || to < 0 || from === to) return false;
  const [moved] = items.splice(from, 1);
  items.splice(to, 0, moved);
  return true;
}

module.exports = { clampContentBounds, clampSplitRatio, splitBounds, moveById };
