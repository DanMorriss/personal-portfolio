/** How high a pipe is. */
export const PIPE = 20;
const LIP = 7;
/** Half the width of its lip, and of the rest. */
const LIP_HALF = 15;
const HALF = 13;
/** How near its middle Dan has to be to be on it. */
const ON = 17;
/** How near a dog has to be, which is less so that they can wait beside it. */
const DOG_ON = 16;
/** How much further off they start to hop up. */
const HOP = 16;
const DOG_HOP = 10;
/** How near he has to be to be told to go down it, as it's hard to be exact at a run. */
const NEAR = 45;
/** How long before a project arrives its first pipe can be, in screens. */
const EARLY = 0.1;

const EDGE = "#1f1033";
const PAINT = {
  VISIT: { face: "#2fa84f", light: "#8be38f", dark: "#1b6e3a" },
  CODE: { face: "#6501a8", light: "#b467ea", dark: "#3b0463" },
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

const drawPipe = (c, word, middle, floor) => {
  const { face, light, dark } = PAINT[word];
  const top = floor - PIPE;
  for (const [half, y, tall] of [
    [HALF, top + LIP, PIPE - LIP],
    [LIP_HALF, top, LIP],
  ]) {
    const wide = half * 2 + 1;
    c.fillStyle = EDGE;
    c.fillRect(middle - half - 1, y, wide + 2, tall);
    c.fillStyle = face;
    c.fillRect(middle - half, y + 1, wide, tall - 1);
    c.fillStyle = light;
    c.fillRect(middle - half + 1, y + 1, 2, tall - 1);
    c.fillStyle = dark;
    c.fillRect(middle + half - 2, y + 1, 3, tall - 1);
  }
  c.fillStyle = EDGE;
  c.fillRect(middle - LIP_HALF, top, LIP_HALF * 2 + 1, 1);
  c.fillRect(middle - LIP_HALF, top + LIP, LIP_HALF * 2 + 1, 1);
  c.fillStyle = "#ffffff";
  drawWord(c, word, middle, top + LIP + 4);
};

/** An arrow down to a pipe. */
const drawArrow = (c, middle, y) => {
  for (const [colour, grow] of [[EDGE, 1], ["#ffffff", 0]]) {
    c.fillStyle = colour;
    for (let row = 0; row < 3; row++) {
      const wide = (2 - row) * 2 + 1 + grow * 2;
      c.fillRect(middle - 2 + row - grow, y + row - grow, wide, 1 + grow * 2);
    }
  }
};

const liftAt = (away, on, hop) => {
  if (away <= on) return PIPE;
  const out = (away - on) / hop;
  return out < 1 ? PIPE * (1 - out * out) : 0;
};

/**
 * Pipes that lead to a project's links, for Dan to stand on and go down. Each takes the place
 * of a tennis ball. Places are how far along the run something is, in pixels.
 *
 * `stops` are the World's, `every` is how far apart the hurdles are, and `slots` how far behind
 * Dan each dog runs.
 */
export const makePipes = (stops, every, slots) => {
  const pipes = stops.flatMap(({ start, links = [] }) =>
    links.map((link, i) => ({ ...link, start, i, n: 0, place: 0 })),
  );
  const awayFrom = (place) =>
    Math.min(...pipes.map((pipe) => Math.abs(pipe.place - place)));
  const within = (far) => (place) =>
    pipes.find((pipe) => Math.abs(pipe.place - place) <= far);
  const at = within(ON);

  return {
    /** Puts them halfway between hurdles, for how far a screen is run and where Dan stands. */
    arrange(speed, runner) {
      for (const pipe of pipes) {
        const from = (pipe.start - EARLY) * speed + runner;
        pipe.n = Math.ceil(from / every - 0.5) + pipe.i;
        pipe.place = (pipe.n + 0.5) * every;
      }
    },

    /** Whether there's one between this hurdle and the next. */
    isAt: (n) => pipes.some((pipe) => pipe.n === n),

    /** The one Dan's on, if any. */
    at,

    /** The one he's on or right by, if any. */
    near: within(NEAR),

    /** How far off the ground they are because of a pipe, on it or hopping up or down. */
    lift: (place) => liftAt(awayFrom(place), ON, HOP),
    dogLift: (place) => liftAt(awayFrom(place), DOG_ON, DOG_HOP),

    /** Whether Dan can stop here with nobody left in the air. */
    canStop(place) {
      if (at(place)) return true;
      if (awayFrom(place) < ON + HOP) return false;
      return slots.every((behind) => {
        const away = awayFrom(place - behind);
        return away <= DOG_ON || away >= DOG_ON + DOG_HOP;
      });
    },

    /** Draws them, with arrows to them when `hint` is set, but for the one Dan's on. */
    draw(c, cam, floor, now, dan, hint) {
      for (const pipe of pipes) {
        const x = Math.round(pipe.place - cam);
        if (x < -40 || x > c.canvas.width + 40) continue;
        drawPipe(c, pipe.word, x, floor);
        if (hint && Math.abs(pipe.place - dan) > ON + HOP) {
          drawArrow(c, x, floor - PIPE - 9 + (Math.floor(now / 400) % 2));
        }
      }
    },
  };
};
