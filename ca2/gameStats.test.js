// gameStats.test.js
// In this file I unit test the helper functions from gameStats.js.
import { parseBoardSize, calculateAverageClicks } from './gameStats.js';

describe('parseBoardSize', () => {
  test('parses "3 x 4" into rows, cols, totalCards', () => {
    // a valid size string should give me the right numbers
    // and the totalCards should be rows * cols.
    const result = parseBoardSize('3 x 4');

    expect(result.rows).toBe(3);
    expect(result.cols).toBe(4);
    expect(result.totalCards).toBe(12);
  });

  test('throws if board has odd number of cards', () => {
    // A memory game needs pairs, so the total number of cards must be even.
    // "3 x 3" = 9 cards, so I expect parseBoardSize to reject it with a clear error message.
    expect(() => parseBoardSize('3 x 3')).toThrow(
      'Board must contain an even number of cards.'
    );
  });
});

describe('calculateAverageClicks', () => {
  // Basic correctness test: average of 10, 20, 30 should be exactly 20.
  test('calculates average from a simple array', () => {
    const avg = calculateAverageClicks([10, 20, 30]);
    expect(avg).toBe(20);
  });

  test('ignores invalid values when calculating average', () => {
    // This test checks my “data validation” behaviour.
    // In the real app, data can be messy (wrong types, NaN, negative numbers, etc),
    // so my helper filters those out instead of crashing or giving a wrong result.
    const avg = calculateAverageClicks([10, 'oops', -5, 30, NaN]);
    // valid values here: 10 and 30 -> average 20
    expect(avg).toBe(20);
  });
});
