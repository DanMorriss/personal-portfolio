/** How high a ball floats: out of Dan's reach until he jumps. */
const HIGH = 48;
/** How far off the ground he has to be to reach one. */
const REACH = 14;
/** How near to one, along the ground. */
const NEAR = 9;
/** How long the sparkle lasts when one's caught, in milliseconds. */
const SPARKLE = 400;

const GRAVITY = 420;
/** How far in front of its middle a dog's mouth is, and how high. */
const MOUTH = [12, 12];

const drawBall = (c, x, y, turned = false) => {
  c.fillStyle = "#3d5200";
  c.fillRect(x - 2, y - 4, 5, 9);
  c.fillRect(x - 4, y - 2, 9, 5);
  c.fillRect(x - 3, y - 3, 7, 7);
  c.fillStyle = "#d8f03c";
  c.fillRect(x - 2, y - 3, 5, 7);
  c.fillRect(x - 3, y - 2, 7, 5);
  c.fillStyle = "#ffffff";
  for (const [a, b] of [[-2, -2], [-1, -1], [-1, 0], [-1, 1], [-2, 2]]) {
    c.fillRect(turned ? x + b : x + a, turned ? y + a : y + b, 1, 1);
  }
};

/**
 * Tennis balls to jump for, one between each hurdle and the next, and a game of fetch with
 * those he's caught. Places are how far along the run something is, in pixels.
 *
 * `slots` is how far behind Dan each dog runs, and `isBlock` whether there's a block instead of a
 * ball after a hurdle, by the hurdle's number.
 */
export const makeFetch = (every, slots, isBlock) => {
  const taken = new Map(); // when each was caught, by its number
  let held = 0;
  let ball = null; // the one that's been thrown: { place, up, along, rise, carrier }
  const dogs = slots.map((behind) => ({ behind, place: 0, out: false, facing: 1 }));
  const placeOf = (n) => (n + 0.5) * every;

  return {
    dogs,
    held: () => held,
    busy: () => ball !== null || dogs.some(({ out }) => out),

    /** Catches any he passed between two places while he was high enough. */
    take(from, to, lift, last, now) {
      if (lift < REACH) return;
      const [low, high] = [Math.min(from, to) - NEAR, Math.max(from, to) + NEAR];
      for (let n = Math.max(0, Math.ceil(low / every - 0.5)); ; n++) {
        const place = placeOf(n);
        if (place > high || place >= last) break;
        if (taken.has(n) || isBlock(n)) continue;
        taken.set(n, now);
        held++;
      }
    },

    /** Throws one, if he has one and the last has come back. */
    launch(place, up, facing, pace, width) {
      if (!held || ball || dogs.some(({ out }) => out)) return false;
      held--;
      const along = facing * width * 0.45 + pace;
      ball = { place: place + facing * 8, up: up + 20, along, rise: 150, carrier: null };
      for (const dog of dogs) {
        dog.place = place - dog.behind;
        dog.out = true;
      }
      return true;
    },

    /**
     * Moves the ball and the dogs on. `dan` is where he is, `pace` how fast he's going, and
     * `from` and `to` the ends the ball bounces off.
     */
    step(seconds, dan, pace, width, from, to) {
      if (ball && !ball.carrier) {
        ball.rise -= GRAVITY * seconds;
        ball.up += ball.rise * seconds;
        ball.place += ball.along * seconds;
        if (ball.up <= 3) {
          ball.up = 3;
          ball.rise = ball.rise < -40 ? -ball.rise * 0.55 : 0;
          ball.along *= ball.rise ? 0.7 : Math.exp(-3 * seconds);
        }
        if (ball.place < from || ball.place > to) ball.along *= -0.5;
        ball.place = Math.max(from, Math.min(to, ball.place));
      }
      dogs.forEach((dog, i) => {
        if (!dog.out) return;
        const chasing = ball && !ball.carrier;
        const target = chasing ? ball.place : dan - dog.behind;
        const away = target - dog.place;
        // The hound's the quicker, and they never get left far behind
        const sprint = Math.max(170, width * 0.75) * (i ? 0.85 : 1);
        const speed = Math.max(sprint + Math.abs(pace), Math.abs(away) * 2);
        if (Math.abs(away) > 0.5) dog.facing = Math.sign(away);
        dog.place += Math.sign(away) * Math.min(Math.abs(away), speed * seconds);
        const there = Math.abs(target - dog.place) < 6;
        if (chasing) {
          if (there && ball.up < 16) ball.carrier = dog;
        } else if (there) {
          dog.out = false;
          if (ball?.carrier === dog) {
            ball = null;
            held++;
          }
        }
      });
    },

    /** The balls still to catch. */
    draw(c, cam, floor, last, now) {
      for (let n = Math.max(0, Math.floor(cam / every - 0.5)); ; n++) {
        const place = placeOf(n);
        const x = Math.round(place - cam);
        if (x > c.canvas.width + 10 || place >= last) break;
        if (isBlock(n)) continue;
        const y = floor - HIGH;
        if (!taken.has(n)) {
          drawBall(c, x, y + Math.round(Math.sin(now / 260 + n) * 1.5));
          continue;
        }
        const gone = (now - taken.get(n)) / SPARKLE;
        if (gone >= 1) continue;
        const out = Math.round(3 + gone * 10);
        c.fillStyle = "#d8f03c";
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          c.fillRect(x + dx * out, y + dy * out, 2, 2);
        }
      }
    },

    /** The one that's been thrown; `liftAt` is how high a dog is at a place. */
    drawThrown(c, cam, floor, liftAt) {
      if (!ball) return;
      const dog = ball.carrier;
      const place = dog ? dog.place + dog.facing * MOUTH[0] : ball.place;
      const up = dog ? liftAt(dog.place) + MOUTH[1] : ball.up;
      const turned = !dog && Math.floor(ball.place / 7) % 2 !== 0;
      drawBall(c, Math.round(place - cam), Math.round(floor - up) - 1, turned);
    },
  };
};
