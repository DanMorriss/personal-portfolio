/** How high the bottom of a block is: just over Dan's head, until he jumps. */
const HIGH = 49;
/** How far off the ground he is when his head meets it. */
const REACH = 21;
const WIDE = 25;
const TALL = 15;
/** How near its middle he has to be, along the ground. */
const NEAR = WIDE / 2 + 4;
/** How long it bounces for when it's hit, in milliseconds. */
const BOUNCE = 260;
const SPARKS = 450;
/** How long before a project arrives its first block can be, in screens. */
const EARLY = 0.1;

const EDGE = "#1f1033";
/** Like the buttons on the card: the one to visit is dark, and the one for the code light. */
const PAINT = {
  VISIT: { face: "#6501a8", light: "#a64be0", dark: "#2c0249", text: "#ffffff" },
  CODE: { face: "#f3e6fc", light: "#ffffff", dark: "#c39be0", text: "#31054f" },
};
const LETTERS = {
  C: ["###", "#..", "#..", "#..", "###"],
  D: ["##.", "#.#", "#.#", "#.#", "##."],
  E: ["###", "#..", "##.", "#..", "###"],
  I: ["###", ".#.", ".#.", ".#.", "###"],
  O: ["###", "#.#", "#.#", "#.#", "###"],
  S: ["###", "#..", "###", "..#", "###"],
  T: ["###", ".#.", ".#.", ".#.", ".#."],
  V: ["#.#", "#.#", "#.#", "#.#", ".#."],
};

const drawWord = (c, word, middle, y) => {
  const left = middle - Math.floor((word.length * 4 - 1) / 2);
  [...word].forEach((letter, i) =>
    LETTERS[letter].forEach((row, dy) =>
      [...row].forEach((dot, dx) => {
        if (dot === "#") c.fillRect(left + i * 4 + dx, y + dy, 1, 1);
      }),
    ),
  );
};

const drawBlock = (c, word, middle, y) => {
  const { face, light, dark, text } = PAINT[word];
  const x = middle - (WIDE - 1) / 2;
  c.fillStyle = EDGE;
  c.fillRect(x, y - 1, WIDE, TALL + 2);
  c.fillRect(x - 1, y, WIDE + 2, TALL);
  c.fillStyle = face;
  c.fillRect(x, y, WIDE, TALL);
  c.fillStyle = light;
  c.fillRect(x, y, WIDE, 1);
  c.fillRect(x, y, 1, TALL);
  c.fillStyle = dark;
  c.fillRect(x, y + TALL - 2, WIDE, 2);
  c.fillRect(x + WIDE - 1, y, 1, TALL);
  c.fillStyle = text;
  drawWord(c, word, middle, y + 4);
};

/** An arrow up to a block, from where he'd jump. */
const drawArrow = (c, middle, y) => {
  for (const [colour, grow] of [[EDGE, 1], ["#ffffff", 0]]) {
    c.fillStyle = colour;
    for (let row = 0; row < 3; row++) {
      c.fillRect(middle - row - grow, y + row - grow, row * 2 + 1 + grow * 2, 1 + grow * 2);
    }
  }
};

/**
 * Blocks that open a project's links when Dan jumps into them from below. Each takes the place
 * of a tennis ball, so nobody opens one by jumping for a ball.
 *
 * `stops` are the World's, and `every` is how far apart the hurdles are.
 */
export const makeBlocks = (stops, every) => {
  const blocks = stops.flatMap(({ start, links = [] }) =>
    links.map((link, i) => ({ ...link, start, i, n: null, hitAt: -Infinity })),
  );
  let found = false; // whether he's hit one, so knows what they do
  const placeOf = ({ n }) => (n + 0.5) * every;

  return {
    /** Puts them halfway between hurdles, for how far a screen is run and where Dan stands. */
    arrange(speed, runner) {
      for (const block of blocks) {
        const from = (block.start - EARLY) * speed + runner;
        block.n = Math.ceil(from / every - 0.5) + block.i;
      }
    },

    /** Whether there's one between this hurdle and the next. */
    isAt: (n) => blocks.some((block) => block.n === n),

    /** The one he's just hit, if any, on his way up between two places. */
    hit(from, to, lift, now) {
      if (lift < REACH) return undefined;
      const [low, high] = [Math.min(from, to) - NEAR, Math.max(from, to) + NEAR];
      const block = blocks.find((one) => placeOf(one) > low && placeOf(one) < high);
      if (block) {
        block.hitAt = now;
        found = true;
      }
      return block;
    },

    draw(c, cam, floor, now) {
      for (const block of blocks) {
        const x = Math.round(placeOf(block) - cam);
        if (x < -40 || x > c.canvas.width + 40) continue;
        const since = now - block.hitAt;
        const up = since < BOUNCE ? Math.sin((since / BOUNCE) * Math.PI) * 6 : 0;
        const y = floor - HIGH - TALL - Math.round(up);
        drawBlock(c, block.word, x, y);
        if (!found) drawArrow(c, x, floor - HIGH + 5 + (Math.floor(now / 400) % 2));
        if (since >= SPARKS) continue;
        const gone = since / SPARKS;
        const out = Math.round(WIDE / 2 + gone * 14);
        c.fillStyle = "#ffd23f";
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]) {
          c.fillRect(x + dx * out - 1, y + 7 + dy * Math.round(4 + gone * 12), 2, 2);
        }
      }
    },
  };
};
