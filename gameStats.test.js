import { parseBoardSize, calculateAverageClicks } from './gameStats.js';

describe('parseBoardSize', () => {
  test('parses "3 x 4" into rows, cols, totalCards', () => {
    const result = parseBoardSize('3 x 4');

    expect(result.rows).toBe(3);
    expect(result.cols).toBe(4);
    expect(result.totalCards).toBe(12);
  });

  test('throws if board has odd number of cards', () => {
    expect(() => parseBoardSize('3 x 3')).toThrow(
      'Board must contain an even number of cards.'
    );
  });
});

describe('calculateAverageClicks', () => {
  test('calculates average from a simple array', () => {
    const avg = calculateAverageClicks([10, 20, 30]);
    expect(avg).toBe(20);
  });

  test('ignores invalid values when calculating average', () => {
    const avg = calculateAverageClicks([10, 'oops', -5, 30, NaN]);
    // valid values here: 10 and 30 -> average 20
    expect(avg).toBe(20);
  });
});
