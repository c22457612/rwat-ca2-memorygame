// gameStats.js

// Parse a board size string like "3 x 4" into { rows, cols, totalCards }.
export function parseBoardSize(sizeString) {
  if (typeof sizeString !== 'string') {
    throw new Error('size must be a string');
  }

  const match = sizeString.toLowerCase().match(/(\d+)\s*x\s*(\d+)/);
  if (!match) {
    throw new Error('size must be in the format "rows x cols"');
  }

  const rows = Number.parseInt(match[1], 10);
  const cols = Number.parseInt(match[2], 10);

  if ((rows * cols) % 2 !== 0) {
    throw new Error('Board must contain an even number of cards.');
  }

  return {
    rows,
    cols,
    totalCards: rows * cols,   
  };
}

// Calculate the average number of clicks, rounded to one decimal place.
export function calculateAverageClicks(clickCounts) {
  if (!Array.isArray(clickCounts) || clickCounts.length === 0) {
    return 0;
  }

  // keep only valid, non-negative finite numbers
  const valid = clickCounts.filter(
    (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0
  );

  if (valid.length === 0) {
    return 0;
  }

  const total = valid.reduce((sum, clicks) => sum + clicks, 0);
  const average = total / valid.length;

  return Number(average.toFixed(1));
}

