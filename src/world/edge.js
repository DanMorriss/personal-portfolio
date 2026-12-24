/** Where one world gives way to the next: rows of pixels, some further on than others. */
const RAGGED = [0, 6, 2, 8, 4, 1, 7, 3];
const ROW = 3;

const jutAt = (row) =>
  RAGGED[((row % RAGGED.length) + RAGGED.length) % RAGGED.length];

/** Keeps what's drawn on a canvas between two edges. */
export const clipTo = (c, from, to) => {
  c.beginPath();
  for (let row = 0; row * ROW < c.canvas.height; row++) {
    c.rect(from + jutAt(row), row * ROW, to - from, ROW);
  }
  c.clip();
};

/** Room round a card for its shadow. */
const SHADOW = 90;
/** The clip-path of what none of can be seen. */
export const COVERED = "inset(100%)";

/**
 * The clip-path that keeps a card between the same two edges as its world, so the worlds
 * either side seem to cover it. `box` is where the card is on the screen, and `scale` the size
 * of the world's pixels.
 */
export const cardClip = (box, from, to, scale) => {
  const least = -SHADOW;
  const most = box.width + SHADOW;
  const across = (x) =>
    Math.min(most, Math.max(least, Math.round(x * scale - box.left)));
  const widest = Math.max(...RAGGED);
  if (across(from) === most || across(to + widest) === least) return COVERED;
  if (across(from + widest) === least && across(to) === most) return "none";

  const high = ROW * scale;
  const left = [];
  const right = [];
  const first = Math.floor((box.top - SHADOW) / high);
  for (let row = first; row * high < box.bottom + SHADOW; row++) {
    const top = Math.round(row * high - box.top);
    for (const y of [top, top + high]) {
      left.push(`${across(from + jutAt(row))}px ${y}px`);
      right.push(`${across(to + jutAt(row))}px ${y}px`);
    }
  }
  return `polygon(${[...left, ...right.reverse()].join()})`;
};
