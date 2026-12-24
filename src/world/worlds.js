/**
 * The worlds the page runs through, one for the start, each project and the end. They're drawn
 * small, a few hundred pixels across, and scaled up.
 *
 * Each has `sky` (all of what's behind the page), `ground` (what's run along) and `hurdle`
 * (what's jumped over, drawn up from the ground around x). `cam` is how far has been run.
 */

const box = (c, colour, x, y, w, h) => {
  c.fillStyle = colour;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

const disc = (c, colour, x, y, radius) => {
  c.fillStyle = colour;
  for (let dy = -radius; dy <= radius; dy++) {
    const half = Math.round(Math.sqrt(radius * radius - dy * dy));
    c.fillRect(Math.round(x) - half, Math.round(y) + dy, half * 2, 1);
  }
};

/** The same number each time for the same things, so scenery doesn't change as it's passed. */
const random = (a, b = 0) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Repeats something across the screen, moving at a share of the running speed. */
const along = (c, cam, speed, every, draw) => {
  const from = Math.floor((cam * speed) / every) - 1;
  const to = Math.ceil((cam * speed + c.canvas.width) / every) + 1;
  for (let i = from; i <= to; i++) draw(Math.round(i * every - cam * speed), i);
};

const bands = (c, colours, bottom) =>
  colours.forEach((colour, i) => {
    const y = Math.round((bottom / colours.length) * i);
    box(c, colour, 0, y, c.canvas.width, c.canvas.height - y);
  });

const hills = (c, colour, cam, speed, base, height, length) => {
  c.fillStyle = colour;
  for (let x = 0; x < c.canvas.width; x += 2) {
    const at = (x + cam * speed) / length;
    const y = base - (Math.sin(at) * 0.6 + Math.sin(at * 2.3 + 1) * 0.4 + 1) * height * 0.5;
    c.fillRect(x, Math.round(y / 2) * 2, 2, c.canvas.height);
  }
};

const cloud = (c, colour, x, y) => {
  box(c, colour, x, y, 26, 5);
  box(c, colour, x + 5, y - 4, 14, 4);
  box(c, colour, x + 9, y - 7, 6, 3);
};

const stars = (c, colour, cam, horizon, twinkle) =>
  along(c, cam, 0.05, 14, (x, i) => {
    if (random(i, 3) > 0.15 || Math.floor(twinkle * 2 + i) % 5) {
      box(c, colour, x + random(i) * 12, random(i, 1) * horizon * 0.85, 1, 1);
    }
  });

/** Ground with an edge along the top and flecks going by. */
const earth = (c, cam, y, { top, fill, fleck }) => {
  box(c, fill, 0, y, c.canvas.width, c.canvas.height - y);
  box(c, top, 0, y, c.canvas.width, 3);
  along(c, cam, 1, 11, (x, i) => {
    box(c, top, x + random(i) * 8, y + 3, 3, 1 + random(i, 2) * 2);
    box(c, fleck, x + random(i, 4) * 9, y + 7 + random(i, 5) * 10, 3, 1);
  });
};

const start = {
  sky: (c, cam, y) => {
    bands(c, ["#ffffff", "#ffffff", "#fdfaff", "#faf4ff"], y);
    along(c, cam, 0.08, 120, (x, i) =>
      cloud(c, "#f3e8fd", x, y * (0.12 + random(i) * 0.3)),
    );
    hills(c, "#efe0fc", cam, 0.15, y, y * 0.24, 46);
    hills(c, "#e0c8f7", cam, 0.3, y, y * 0.12, 30);
  },
  ground: (c, cam, y) =>
    earth(c, cam, y, { top: "#8e3fd0", fill: "#4a1475", fleck: "#6a2a9e" }),
  // A log
  hurdle: (c, x, y) => {
    box(c, "#7a4a2a", x - 6, y - 6, 12, 6);
    box(c, "#96613a", x - 6, y - 6, 12, 2);
    box(c, "#e3b98a", x + 4, y - 5, 3, 4);
  },
};

const gym = {
  sky: (c, cam, y, time) => {
    const width = c.canvas.width;
    bands(c, ["#060b1a", "#08101f", "#0a1528", "#0d1b33"], y);
    stars(c, "#7fb6d8", cam, y, time);
    // The timer's ring, counting round
    const radius = Math.round(Math.min(y * 0.34, width * 0.3));
    const [cx, cy] = [width * (width > y ? 0.72 : 0.5), y * 0.46];
    const turned = (time / 12) % 1;
    for (let i = 0; i < 90; i++) {
      const angle = (i / 90) * Math.PI * 2;
      box(
        c,
        i / 90 < turned ? "#a78bfa" : "#1b2c4d",
        cx + Math.sin(angle) * radius - 2,
        cy - Math.cos(angle) * radius - 2,
        4,
        4,
      );
    }
    // Racks of weights
    along(c, cam, 0.35, 74, (x, i) => {
      const height = 22 + Math.floor(random(i) * 3) * 6;
      box(c, "#16294a", x, y - height, 3, height);
      box(c, "#16294a", x + 42, y - height, 3, height);
      for (let shelf = y - height + 4; shelf < y - 4; shelf += 9) {
        box(c, "#1d3660", x - 6, shelf + 1, 57, 1);
        for (const plate of [-6, -3, 46, 49]) {
          box(c, i % 2 ? "#1f6f8b" : "#4b3f86", x + plate, shelf - 2, 2, 7);
        }
      }
    });
  },
  ground: (c, cam, y) =>
    earth(c, cam, y, { top: "#22c3ee", fill: "#0e1c36", fleck: "#1d3660" }),
  // A kettlebell
  hurdle: (c, x, y) => {
    box(c, "#a78bfa", x - 3, y - 11, 6, 1);
    box(c, "#a78bfa", x - 4, y - 10, 2, 4);
    box(c, "#a78bfa", x + 2, y - 10, 2, 4);
    disc(c, "#7c5ce0", x, y - 4, 4);
    box(c, "#c4b5fd", x - 2, y - 6, 2, 2);
  },
};

const BLOCKS = ["#e4572e", "#f3a712", "#3da5a0", "#2e6fb7", "#8cc152"];
const play = {
  sky: (c, cam, y) => {
    bands(c, ["#fdeee6", "#fce7db", "#fbdfd0", "#f9d6c4"], y);
    // Bunting
    along(c, cam, 0.12, 12, (x, i) => {
      const dip = Math.round(Math.abs(Math.sin(i * 0.42)) * 7) + 5;
      box(c, "#c99c86", x, dip, 12, 1);
      for (let row = 0; row < 6; row++) {
        box(c, BLOCKS[((i % 5) + 5) % 5], x + 2 + row / 2, dip + 1 + row, 8 - row, 1);
      }
    });
    hills(c, "#f6c6b0", cam, 0.12, y, y * 0.16, 40);
    // A play village
    along(c, cam, 0.35, 62, (x, i) => {
      const height = 30 + Math.floor(random(i) * 4) * 7;
      const wall = ["#fff6ee", "#d8ece6", "#fbe6ae", "#dbe6f5"][((i % 4) + 4) % 4];
      box(c, wall, x, y - height, 44, height);
      for (let row = 0; row < 12; row++) {
        box(c, BLOCKS[((i % 5) + 5) % 5], x - 3 + row * 2, y - height - row, 50 - row * 4, 1);
      }
      disc(c, "#c98f76", x + 13, y - 13, 6);
      box(c, "#c98f76", x + 7, y - 13, 12, 13);
      box(c, "#8fb8d8", x + 27, y - height + 8, 10, 9);
      box(c, "#ffffff", x + 31, y - height + 8, 1, 9);
    });
  },
  ground: (c, cam, y) => {
    earth(c, cam, y, { top: "#3da5a0", fill: "#e98e6f", fleck: "#d97a5a" });
  },
  // Building blocks
  hurdle: (c, x, y, i) => {
    box(c, BLOCKS[i % 5], x - 7, y - 6, 7, 6);
    box(c, BLOCKS[(i + 2) % 5], x, y - 6, 7, 6);
    box(c, BLOCKS[(i + 3) % 5], x - 4, y - 12, 7, 6);
    box(c, "#ffffff", x - 2, y - 10, 2, 2);
  },
};

const kitchen = {
  sky: (c, cam, y) => {
    box(c, "#e9f4ea", 0, 0, c.canvas.width, c.canvas.height);
    along(c, cam, 0.12, 12, (x) => box(c, "#dcecde", x, 0, 1, y));
    for (let row = 0; row < y; row += 12) {
      box(c, "#dcecde", 0, row, c.canvas.width, 1);
    }
    // A window, then a shelf, over and over
    along(c, cam, 0.25, 110, (x, i) => {
      const top = Math.round(y * 0.42);
      if (i % 2) {
        box(c, "#ffffff", x, top - 8, 44, 34);
        box(c, "#a9dcef", x + 3, top - 5, 38, 28);
        box(c, "#7fc08a", x + 3, top + 14, 38, 9);
        box(c, "#ffffff", x + 21, top - 5, 2, 28);
        box(c, "#e4572e", x - 2, top - 10, 9, 34);
        box(c, "#e4572e", x + 37, top - 10, 9, 34);
      } else {
        box(c, "#a8703f", x, top + 12, 62, 3);
        for (const [at, colour, tall] of [
          [4, "#2f855a", 12],
          [16, "#f3a712", 9],
          [28, "#e4572e", 14],
          [41, "#2e6fb7", 8],
          [51, "#ffffff", 11],
        ]) {
          box(c, colour, x + at, top + 12 - tall, 8, tall);
          box(c, "#5b3a21", x + at + 1, top + 10 - tall, 6, 2);
        }
      }
    });
    // The worktop, and the pan on it
    along(c, cam, 0.45, 96, (x) => {
      box(c, "#2f7d4c", x, y - 24, 96, 24);
      box(c, "#f7efe2", x, y - 27, 96, 4);
      box(c, "#256a3f", x + 46, y - 20, 1, 18);
      box(c, "#f7efe2", x + 38, y - 14, 5, 2);
      box(c, "#f7efe2", x + 50, y - 14, 5, 2);
      box(c, "#5a6b78", x + 14, y - 37, 20, 10);
      box(c, "#5a6b78", x + 33, y - 35, 9, 2);
      box(c, "#7d8f9c", x + 13, y - 39, 22, 2);
    });
  },
  ground: (c, cam, y) => {
    box(c, "#c98d55", 0, y, c.canvas.width, c.canvas.height - y);
    box(c, "#e2ad75", 0, y, c.canvas.width, 3);
    along(c, cam, 1, 34, (x) => {
      box(c, "#a56f3d", x, y + 3, 1, 8);
      box(c, "#a56f3d", x + 17, y + 11, 1, 20);
    });
    box(c, "#a56f3d", 0, y + 10, c.canvas.width, 1);
  },
  // A bag of shopping
  hurdle: (c, x, y) => {
    box(c, "#5fae57", x - 5, y - 16, 3, 7);
    box(c, "#e9b872", x, y - 15, 3, 6);
    box(c, "#e4572e", x + 3, y - 12, 4, 4);
    box(c, "#b98552", x - 7, y - 10, 14, 10);
    box(c, "#d3a26c", x - 7, y - 10, 14, 2);
  },
};

const neon = {
  sky: (c, cam, y, time) => {
    const width = c.canvas.width;
    bands(
      c,
      ["#12052e", "#1d0740", "#2f0b57", "#4d1069", "#7a1a78", "#b32b7c", "#e2507a"],
      y,
    );
    stars(c, "#ffd9f7", cam, y * 0.6, time);
    // A striped sun
    const radius = Math.round(Math.min(y * 0.3, width * 0.3));
    const [cx, cy] = [width * (width > y ? 0.7 : 0.5), y * 0.5];
    for (let dy = -radius; dy <= radius; dy++) {
      if (dy > 0 && dy % 7 < 1 + dy / 14) continue;
      const half = Math.sqrt(radius * radius - dy * dy);
      box(c, dy < -radius * 0.2 ? "#ffd84d" : dy < radius * 0.35 ? "#ff9b54" : "#ff5e8a", cx - half, cy + dy, half * 2, 1);
    }
    // Pointed mountains
    along(c, cam, 0.2, 64, (x, i) => {
      const height = Math.round(y * (0.16 + random(i) * 0.14));
      for (let row = 0; row < height; row++) {
        const half = (row / height) * 44;
        box(c, "#1b0638", x - half, y - height + row, half * 2, 1);
        box(c, "#21d4fd", x - half, y - height + row, 1, 1);
        box(c, "#21d4fd", x + half, y - height + row, 1, 1);
      }
    });
  },
  ground: (c, cam, y) => {
    const { width, height } = c.canvas;
    box(c, "#14042c", 0, y, width, height - y);
    box(c, "#ff4fd8", 0, y, width, 2);
    for (let line = 4, gap = 3; y + line < height; line += gap, gap += 2) {
      box(c, "#8a2a9c", 0, y + line, width, 1);
    }
    along(c, cam, 1, 22, (x) => {
      for (let row = 2; y + row < height; row++) {
        const spread = (x - width / 2) * (row / 40);
        box(c, "#8a2a9c", x + spread, y + row, 1, 1);
      }
    });
  },
  // A coin on a block
  hurdle: (c, x, y, i, time) => {
    box(c, "#21d4fd", x - 5, y - 9, 10, 9);
    box(c, "#0b7fa3", x - 4, y - 8, 8, 7);
    box(c, "#ffffff", x - 1, y - 6, 2, 3);
    const thin = Math.floor(time * 4) % 2;
    box(c, "#ffd84d", x - (thin ? 1 : 3), y - 34, thin ? 2 : 6, 7);
  },
};

const barber = {
  sky: (c, cam, y, time) => {
    box(c, "#17181b", 0, 0, c.canvas.width, c.canvas.height);
    along(c, cam, 0.12, 9, (x, i) =>
      box(c, i % 2 ? "#1c1e22" : "#202227", x, 0, 9, y),
    );
    box(c, "#3b2a16", 0, y - 26, c.canvas.width, 26);
    box(c, "#c08a3a", 0, y - 28, c.canvas.width, 2);
    // Mirrors with bulbs round them, and poles between
    along(c, cam, 0.3, 104, (x, i) => {
      const top = Math.round(y * 0.3);
      const tall = Math.round(y * 0.36);
      box(c, "#c08a3a", x, top, 44, tall);
      box(c, "#53616b", x + 3, top + 3, 38, tall - 6);
      for (let row = 0; row < tall - 6; row++) {
        box(c, "#71828e", x + 30 - row * 0.4, top + 3 + row, 5, 1);
      }
      for (let bulb = 0; bulb < 5; bulb++) {
        const lit = (Math.floor(time * 2) + bulb + i) % 5;
        box(c, lit ? "#ffe6a3" : "#8d7440", x + 3 + bulb * 9, top - 4, 3, 3);
      }
      const pole = x + 70;
      box(c, "#d9d9d9", pole - 1, top, 12, 3);
      box(c, "#d9d9d9", pole - 1, top + tall - 3, 12, 3);
      for (let row = 3; row < tall - 3; row++) {
        for (let dx = 0; dx < 10; dx++) {
          const stripe = Math.floor((row + dx - time * 10) / 5);
          const colour = ["#f4f4f4", "#d2343c", "#f4f4f4", "#2c5cab"][((stripe % 4) + 4) % 4];
          box(c, colour, pole + dx, top + row, 1, 1);
        }
      }
    });
  },
  ground: (c, cam, y) => {
    box(c, "#2a2c31", 0, y, c.canvas.width, c.canvas.height - y);
    along(c, cam, 1, 12, (x, i) => {
      box(c, i % 2 ? "#e8e1d2" : "#2a2c31", x, y + 2, 12, 8);
      box(c, i % 2 ? "#2a2c31" : "#e8e1d2", x, y + 10, 12, 8);
      box(c, i % 2 ? "#e8e1d2" : "#2a2c31", x, y + 18, 12, 12);
    });
    box(c, "#c08a3a", 0, y, c.canvas.width, 2);
  },
  // A stool
  hurdle: (c, x, y) => {
    box(c, "#b3262e", x - 6, y - 11, 12, 4);
    box(c, "#d9474f", x - 6, y - 11, 12, 1);
    box(c, "#d9d9d9", x - 1, y - 7, 2, 6);
    box(c, "#c08a3a", x - 5, y - 2, 10, 2);
  },
};

const PHOTOS = [
  ["#8ecae6", "#4f9d69"],
  ["#ffb703", "#d1495b"],
  ["#cdb4db", "#6d6875"],
  ["#90e0ef", "#0077b6"],
];
const seaside = {
  sky: (c, cam, y) => {
    bands(c, ["#fff4dc", "#ffecc8", "#ffe2b8", "#ffd5a8"], y);
    disc(c, "#ffc15e", c.canvas.width * 0.66, y * 0.42, Math.round(y * 0.13));
    box(c, "#6cc3d5", 0, y * 0.72, c.canvas.width, y);
    along(c, cam, 0.15, 19, (x, i) =>
      box(c, "#a6e0ea", x, y * (0.75 + random(i) * 0.2), 9, 1),
    );
    hills(c, "#7fb685", cam, 0.22, y + 4, y * 0.2, 52);
    // White houses on the hill
    along(c, cam, 0.22, 26, (x, i) => {
      if (random(i) < 0.45) return;
      const base = y - 4 - random(i, 2) * 8;
      box(c, "#ffffff", x, base - 11, 13, 14);
      box(c, "#d9704a", x - 1, base - 13, 15, 3);
      box(c, "#4f86a6", x + 4, base - 7, 3, 4);
    });
    // Photos pegged on a line
    along(c, cam, 0.4, 40, (x, i) => {
      const dip = Math.round(y * 0.12 + Math.abs(Math.sin(i)) * 4);
      box(c, "#b78b5e", x, dip, 40, 1);
      box(c, "#ffffff", x + 8, dip + 3, 22, 25);
      const [sky, land] = PHOTOS[((i % 4) + 4) % 4];
      box(c, sky, x + 10, dip + 5, 18, 16);
      box(c, land, x + 10, dip + 14, 18, 7);
      box(c, "#8a5a33", x + 18, dip - 1, 2, 6);
    });
  },
  ground: (c, cam, y) =>
    earth(c, cam, y, { top: "#fbe3ac", fill: "#e8bf7d", fleck: "#d3a463" }),
  // A sandcastle
  hurdle: (c, x, y) => {
    box(c, "#d9a75c", x - 7, y - 7, 14, 7);
    for (const tower of [-7, -2, 3]) box(c, "#e6bb75", x + tower, y - 10, 4, 5);
    box(c, "#7a4a2a", x, y - 17, 1, 7);
    box(c, "#d1495b", x + 1, y - 17, 5, 3);
  },
};

const summit = {
  ...start,
  sky: (c, cam, y, time) => {
    bands(c, ["#f3e6ff", "#f7edff", "#fbf3ff", "#fff6fb"], y);
    along(c, cam, 0.08, 90, (x, i) =>
      cloud(c, "#ffffff", x + time * 1.5 - 60, y * (0.1 + random(i) * 0.4)),
    );
    hills(c, "#dcc3f5", cam, 0.12, y, y * 0.42, 34);
    hills(c, "#c7a2ec", cam, 0.25, y, y * 0.2, 24);
  },
};

export const WORLDS = { start, gym, play, kitchen, neon, barber, seaside, summit };

const HOLDS = ["#e4456c", "#f3a712", "#3da5a0", "#5aa9e6", "#8cc152"];

/** The climbing wall the run ends at. */
export const drawWall = (c, x, y, height) => {
  box(c, "#1f1033", x - 1, y - height - 1, 26, height + 1);
  box(c, "#b9a3cf", x, y - height, 24, height);
  for (let row = 0; row < height; row += 16) {
    box(c, "#a78fc0", x, y - height + row, 24, 1);
    box(c, "#a78fc0", x + (row % 32 ? 7 : 16), y - height + row, 1, Math.min(16, height - row));
  }
  for (let row = 5, i = 0; row < height - 3; row += 7, i++) {
    box(c, HOLDS[i % 5], x + 2 + random(i) * 17, y - row, 4, 3);
  }
  // The flag at the top
  box(c, "#1f1033", x + 20, y - height - 22, 1, 22);
  box(c, "#6a06b7", x + 21, y - height - 22, 10, 7);
};
