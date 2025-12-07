// gameStats.js

// Parse a board size string like "3 x 4" into { rows: 3, cols: 4 }.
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
    throw new Error('board must contain an even number of cards');
  }

  return { rows, cols };
}

// Calculate the average number of clicks, rounded to one decimal place.
export function calculateAverageClicks(clickCounts) {
  if (!Array.isArray(clickCounts) || clickCounts.length === 0) {
    return 0;
  }

  const total = clickCounts.reduce((sum, clicks) => sum + clicks, 0);
  const average = total / clickCounts.length;

  return Number(average.toFixed(1));
}
