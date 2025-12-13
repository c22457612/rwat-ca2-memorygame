// gameStats.js
// I keep helper functions in this file so they’re easy to reuse in my app
// (e.g. memorygame.js) and also easy to unit test with Jest (gameStats.test.js).

// I parse a board size string like "3 x 4" into a clean object:
// { rows, cols, totalCards }.
// This lets my <memory-game> component accept the simple size attribute required
// by the assignment, while still validating the input properly.
export function parseBoardSize(sizeString) {
  // I fail fast if the input isn’t a string, because my component expects size="...".
  if (typeof sizeString !== 'string') {
    throw new Error('size must be a string');
  }

  // I accept flexible spacing/casing like "3x4", "3 x 4", "3 X 4", etc.
  const match = sizeString.toLowerCase().match(/(\d+)\s*x\s*(\d+)/);
  if (!match) {
    throw new Error('size must be in the format "rows x cols"');
  }

  // Convert the captured row/col values into integers.
  const rows = Number.parseInt(match[1], 10);
  const cols = Number.parseInt(match[2], 10);

  // A memory game needs pairs, so the total number of cards must be even.
  if ((rows * cols) % 2 !== 0) {
    throw new Error('Board must contain an even number of cards.');
  }

  return {
    rows,
    cols,
    totalCards: rows * cols,
  };
}

// I calculate the average click count from an array of click totals.
// I round to 1 decimal place so it’s consistent for display in the UI.
export function calculateAverageClicks(clickCounts) {
  // If I get no data (or invalid data), I return 0 so the UI has a safe default.
  if (!Array.isArray(clickCounts) || clickCounts.length === 0) {
    return 0;
  }

  // I only keep valid, non-negative finite numbers (filters out nulls/strings/NaN/etc).
  const valid = clickCounts.filter(
    (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0
  );

  // If everything was invalid, again I return 0 to avoid crashing.
  if (valid.length === 0) {
    return 0;
  }

  // Standard mean average calculation.
  const total = valid.reduce((sum, clicks) => sum + clicks, 0);
  const average = total / valid.length;

  // I round to one decimal place for a clean display value.
  return Number(average.toFixed(1));
}
