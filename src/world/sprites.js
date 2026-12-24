/**
 * Pixel-art Dan and his dogs. Heads and bodies are drawn as text, one letter to a pixel, and
 * legs, arms and tails are lines worked out from where each is in its stride.
 */

const OUTLINE = "#1f1033";
const COLOURS = {
  // Dan
  h: "#b9773c",
  H: "#dba35f",
  s: "#f4bf9b",
  d: "#dd9a74",
  b: "#b06a38",
  w: "#ffffff",
  g: "#d5d3e6",
  n: "#3b3f78",
  k: "#231815",
  // The hound
  D: "#33251f",
  E: "#17110f",
  R: "#b8632d",
  r: "#8f4820",
  P: "#9a6be0",
  y: "#e8b25a",
  // The curly one
  A: "#c67d3e",
  a: "#a05f2a",
  L: "#e5a968",
  W: "#fff3e2",
};

const DAN = [
  "...HHHHHH...",
  "..HHHhhHHHH.",
  ".hHHhhhhHHHH",
  ".hhhhhhhhhh.",
  ".hhhsssssss.",
  ".hhsssskssk.",
  ".hssssssssss",
  "..bsssssdds.",
  "..bbsbbbbbb.",
  "..bbbbwwwb..",
  "...bbbbbb...",
  "....sss.....",
  "...wwwwww...",
  "..gwwwwwww..",
  "..gwwwwwww..",
  "..gwwwwwww..",
  "..gwwwwwww..",
  "...nnnnnn...",
  "...nnnnnn...",
];

const HOUND = [
  "...............DDDDD....",
  "..............DDDDDDD...",
  "..............EDDyDDDD..",
  ".............EEDDDDDDDDk",
  ".............EEEDDDDDDD.",
  ".............EEERRDD....",
  "..RRRRRRRRRRREEEPPP.....",
  ".RRRRRRRRRRRREEERRR.....",
  ".RRRRRRRRRRRRREERRR.....",
  ".RRRRRRRRRRRRRRRRRR.....",
  ".rRRRRRRRRRRRRRRRR......",
  "..rrrrrRRRRRrrrrr.......",
];
const HOUND_SITTING = [
  ".......DDDDD...",
  "......DDDDDDD..",
  "......EDDyDDDD.",
  ".....EEDDDDDDDk",
  ".....EEEDDDDDD.",
  ".....EEERRDD...",
  ".....EEEPPP....",
  "....REEERRR....",
  "...RRREERRR....",
  "..RRRRRRRRR....",
  "..RRRRRRRRR....",
  ".RRRRRRrRRR....",
  ".RRRRRRr.RR....",
  ".RRRRRRR.RR....",
  ".rRRRRRRrRRR...",
];

const CURLY = [
  "............A.LA.A......",
  "...........ALAALALA.....",
  "..........ALAALAAALA....",
  "..........aaAAAAkAAA....",
  "..........aaaAAALLLLkk..",
  "..........aaaAAALLLLLk..",
  "..A.AA.A.AaaaALLLLLL....",
  ".ALAAALAALaaaWWWLL......",
  ".AAALAAALAAaaWWWW.......",
  "AAAAAALAAALAAWWWA.......",
  ".aALAAAALAAALAWA........",
  "..aaAaaAaaAaaAa.........",
];
const CURLY_SITTING = [
  ".....A.LA.A....",
  "....ALAALALA...",
  "...ALAALAAALA..",
  "...aaAAAAkAAA..",
  "...aaaAAALLLLkk",
  "...aaaAAALLLLLk",
  "...aaaALLLLLL..",
  "...aaaWWWLL....",
  "...AaaWWWW.....",
  "..ALAAAWWWA....",
  "..AAALAAWAA....",
  ".ALAAAAaALA....",
  ".AAALAAa.AA....",
  ".AAAAALA.LA....",
  ".aAaAAaAaAAA...",
];

const FRAMES = 8;
const PAD = 8;

const plot = (c, x, y, colour, w = 1, h = 1) => {
  c.fillStyle = COLOURS[colour] ?? colour;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};

const stamp = (c, rows, x, y) =>
  rows.forEach((row, dy) =>
    [...row].forEach((letter, dx) => {
      if (letter !== ".") plot(c, x + dx, y + dy, letter);
    }),
  );

/** A bent limb: from a joint, down one length at an angle, then down another. */
const limb = (c, x, y, bends, colours, thickness = 2) => {
  bends.forEach(([length, angle], part) => {
    for (let i = 0; i <= length; i++) {
      const px = x + Math.sin(angle) * i;
      const py = y + Math.cos(angle) * i;
      plot(c, px, py, colours[part], thickness, thickness);
    }
    x += Math.sin(angle) * length;
    y += Math.cos(angle) * length;
  });
  return [x, y];
};

/** Draws a sprite once, with a dark outline so it shows up against any sky. */
const sprite = (width, height, draw) => {
  const make = () => {
    const canvas = document.createElement("canvas");
    canvas.width = width + PAD * 2;
    canvas.height = height + PAD + 1;
    return canvas;
  };
  const shape = make();
  const context = shape.getContext("2d");
  context.translate(PAD, PAD);
  draw(context);

  const edge = make();
  const edges = edge.getContext("2d");
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    edges.drawImage(shape, x, y);
  }
  edges.globalCompositeOperation = "source-in";
  edges.fillStyle = OUTLINE;
  edges.fillRect(0, 0, edge.width, edge.height);
  edges.globalCompositeOperation = "source-over";
  edges.drawImage(shape, 0, 0);
  // Where its feet are, so it can be stood on the ground
  return { image: edge, x: PAD + Math.floor(width / 2), y: PAD + height };
};

const cycle = (draw) =>
  Array.from({ length: FRAMES }, (_, frame) =>
    draw((frame / FRAMES) * Math.PI * 2),
  );

const danLeg = (c, x, phase, shade) => {
  const swing = Math.sin(phase);
  const thigh = swing * 0.85;
  const knee = thigh - Math.max(0, Math.cos(phase)) * 1.35 - 0.15;
  const [fx, fy] = limb(c, x, 18, [[3, thigh], [4, knee]], ["n", shade]);
  plot(c, fx, Math.min(fy + 1, 25), "#e4456c", 4, 2);
};
const danArm = (c, x, phase, shade) =>
  limb(
    c,
    x,
    13,
    [[3, Math.sin(phase) * 0.9], [3, Math.sin(phase) * 0.9 + 1.2]],
    ["g", shade],
  );

/** A dog's four legs in a gallop, the back pair a little behind the front. */
const dogRunning = (rows, leg, shade, tail) =>
  cycle((phase) =>
    sprite(24, 18, (c) => {
      const bob = Math.round(Math.sin(phase));
      const legs = (offset, colour) => {
        for (const [x, lag] of [[3, 0], [14, 2.4]]) {
          const swing = Math.sin(phase + lag + offset);
          limb(
            c,
            x,
            10 + bob,
            [[3, swing * 0.8], [3, swing * 0.8 - Math.max(0, Math.cos(phase + lag + offset)) * 1.1]],
            [colour, colour],
          );
        }
      };
      legs(0.7, shade);
      limb(c, 1, 7 + bob, [[5, -2.3 + Math.sin(phase) * 0.25]], [tail], 2);
      stamp(c, rows, 0, bob);
      legs(0, leg);
    }),
  );
const dogStanding = (rows, leg, shade) =>
  sprite(24, 18, (c) => {
    for (const x of [5, 16]) plot(c, x, 10, shade, 2, 8);
    limb(c, 1, 7, [[5, -2.4]], [leg]);
    stamp(c, rows, 0, 0);
    for (const x of [2, 13]) plot(c, x, 10, leg, 2, 8);
  });
const dogSitting = (rows, tail) =>
  [-2, -2.5].map((wag) =>
    sprite(15, 15, (c) => {
      limb(c, 1, 12, [[5, wag]], [tail]);
      stamp(c, rows, 0, 0);
    }),
  );

const makeDan = () => {
  const danRunning = cycle((phase) =>
    sprite(12, 27, (c) => {
      c.translate(0, Math.round(Math.abs(Math.sin(phase)) * -1));
      danArm(c, 6, phase, "d");
      danLeg(c, 5, phase + Math.PI, "d");
      stamp(c, DAN, 0, 0);
      danLeg(c, 5, phase, "s");
      danArm(c, 4, phase + Math.PI, "s");
    }),
  );
  const danStanding = sprite(12, 27, (c) => {
    stamp(c, DAN, 0, 0);
    for (const x of [3, 7]) {
      plot(c, x, 19, "s", 2, 6);
      plot(c, x, 25, "#e4456c", 3, 2);
    }
    plot(c, 2, 13, "g", 2, 3);
    plot(c, 2, 16, "s", 2, 3);
    plot(c, 8, 13, "g", 2, 3);
    plot(c, 8, 16, "s", 2, 3);
  });
  const danClimbing = [0, 1].map((reach) =>
    sprite(12, 27, (c) => {
      stamp(c, DAN, 0, 0);
      limb(c, 8, 13, [[reach ? 8 : 5, 2.5]], ["s"]);
      limb(c, 6, 13, [[reach ? 4 : 8, 2.2]], ["s"]);
      limb(c, 4, 18, [[3, reach ? 1.2 : 0.4], [4, 0.2]], ["n", "s"]);
      limb(c, 7, 18, [[3, reach ? 0.3 : 1.3], [4, 0]], ["n", "s"]);
    }),
  );
  const danCheering = sprite(12, 27, (c) => {
    limb(c, 2, 13, [[7, Math.PI + 0.5]], ["s"]);
    limb(c, 8, 13, [[7, Math.PI - 0.5]], ["s"]);
    stamp(c, DAN, 0, 0);
    for (const x of [3, 7]) {
      plot(c, x, 19, "s", 2, 6);
      plot(c, x, 25, "#e4456c", 3, 2);
    }
  });
  return {
    running: danRunning,
    standing: danStanding,
    climbing: danClimbing,
    cheering: danCheering,
  };
};

/** Every pose, drawn when it's asked for. */
export const makeSprites = () => ({
  dan: makeDan(),
  hound: {
    running: dogRunning(HOUND, "R", "r", "r"),
    standing: dogStanding(HOUND, "R", "r"),
    sitting: dogSitting(HOUND_SITTING, "r"),
  },
  curly: {
    running: dogRunning(CURLY, "L", "a", "L"),
    standing: dogStanding(CURLY, "L", "a"),
    sitting: dogSitting(CURLY_SITTING, "L"),
  },
});
