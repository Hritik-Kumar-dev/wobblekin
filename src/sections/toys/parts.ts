// What several toys are made of

/** Bricks laid half over each other: joints in shadow, with a thin lit edge below. */
export const bricks = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='116' height='92' fill='none'%3E%3Cpath stroke='%23fff' stroke-opacity='.09'%20stroke-width='2' d='M0 4h116M0 50h116M32 2v44M90 48v44'/%3E%3Cpath stroke='%23000' stroke-opacity='.3'%20stroke-width='4' d='M0 1h116M0 47h116M29 0v46M87 46v46'/%3E%3C/svg%3E") 50% 0`;
export const gold = 'linear-gradient(100deg, #8a5a12, #ffe08a 28%, #fff6cf 42%, #d9961f 70%, #7a4c0c)';
export const steel = 'linear-gradient(#f3f6f7, #b9c3c8 28%, #8a969d 52%, #c5ced2 78%, #7f8b92)';

/** A needle that swings past and settles, as an easing. */
export const spring = (damp = 5, swings = 2.6, stops = 32) => `linear(${Array.from({ length: stops + 1 }, (_, i) => {
  const t = i / stops;
  return i === stops ? 1 : +(1 - Math.exp(-damp * t) * Math.cos(swings * 2 * Math.PI * t)).toFixed(3);
}).join(', ')})`;
