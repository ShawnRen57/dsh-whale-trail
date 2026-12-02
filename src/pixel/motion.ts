/** Positions are fractions of the tank; velocity and separation are measured in tank heights. */
const tau = 2 * Math.PI;
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
export interface Swimmer {
  x: number;
  y: number;
  phase: number;
  facing: number;
  heading: {side: -1 | 0 | 1; progress: number; backtrack: number; hold: number};
  tilt: number;
  depth: number;
}
interface Sardine extends Swimmer {
  school: number;
  seed: number;
  side: number;
  level: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  respondsAt: number;
}

/** Swim broadside even while hovering or climbing. A measurable reversal starts one complete
 * yaw, clocked in display seconds so slow-water mode cannot strand a fish facing the glass. */
export function turnToCourse(fish: Swimmer, vx: number, dt: number, screenSeconds: number, width: number) {
  const h = fish.heading;
  if (!h.side) {
    fish.facing = vx < 0 ? -1 : 1;
    if (dt > 0 && vx !== 0) h.side = vx < 0 ? -1 : 1;
    return;
  }
  if (h.progress === 1) {
    // Integrating travel, rather than testing the sign of a tiny velocity, rejects feeding
    // jitter and holds on the rocks. Threshold is measured in tank heights, not frame count.
    h.hold = Math.max(0,h.hold-screenSeconds);
    h.backtrack = Math.max(0, h.backtrack - vx * h.side * dt);
    if (h.hold > 0 || h.backtrack < Math.min(.0025, width * .023)) return;
    h.side = h.side === 1 ? -1 : 1;
    h.backtrack = 0;
    h.progress = 0;
  }
  const turnSeconds = clamp(.19 + width * .55, .2, .34);
  h.progress = Math.min(1, h.progress + screenSeconds / turnSeconds);
  if (h.progress === 1) h.hold = .22;
  fish.facing = h.progress === 1 ? h.side : -h.side * Math.cos(Math.PI * h.progress);
}

function pose(): Swimmer {
  return {x: 0, y: 0, phase: 0, facing: 1, heading:{side:0,progress:1,backtrack:0,hold:0}, tilt: 0, depth: 1};
}

function cruise(fish: Swimmer, x: number, y: number, dx: number, dy: number, depth: number, aspect: number, dt: number, screenSeconds: number, width: number) {
  fish.x = x;
  fish.y = y;
  turnToCourse(fish, dx, dt, screenSeconds, width);
  const slope = Math.atan2(dy, Math.max(.007, Math.abs(dx) * aspect));
  fish.tilt = clamp(slope * fish.facing, -.46, .46);
  fish.depth = depth;
}

function shoalCenter(group: number, t: number, fullTank: boolean) {
  if (group === 1) return {x: .66 + .19 * Math.sin(t * .17 + .8), y: (fullTank ? .25 : .30) + (fullTank ? .075 : .10) * Math.sin(t * .22 - .7)};
  return {x: .44 + .26 * Math.sin(t * .145 - .72), y: (fullTank ? .710 : .68) + (fullTank ? .042 : .076) * Math.sin(t * .24 + .3)};
}

export function createPixelMotion(density: number, hasSchool: boolean, hasWhale: boolean, exhibitCount = 4) {
  const whale = pose(), manta = pose(), jelly = pose();
  const sardines: Sardine[] = [];
  const densityFraction = clamp(density, 0, 100) / 100;
  const fullness = clamp((exhibitCount - 4) / 32, 0, 1);
  const count = hasSchool ? Math.round(20 + 28*densityFraction - fullness*(7 + 18*densityFraction)) : 0;
  const fullTank = exhibitCount > 20;
  const food = {x: 0, y: 0, age: Infinity};
  let time = 0;

  for (let i = 0; i < count; i++) {
    const seed = i * 2.399963, school = i % 4 === 0 ? 1 : 0;
    const radius = Math.sqrt((i + .6) / count);
    const side = Math.cos(seed) * radius * .139, level = Math.sin(seed) * radius * .06;
    const center = shoalCenter(school, 0, fullTank);
    sardines.push({...pose(), school, seed, side, level, x: center.x + side / 1.8,
      y: center.y + level, vx: .055, vy: .014 * Math.sin(seed), ax: 0, ay: 0,
      phase: seed, depth: .65 + .34 * (Math.cos(seed * 2) + 1) / 2, respondsAt: Infinity});
  }
  function feed(x: number, y: number) {
    food.x = clamp(x, .065, .935);
    food.y = clamp(y, .07, fullTank ? .859 : .78);
    food.age = 0;
    const order = sardines.slice().sort((a, b) =>
      Math.hypot(a.x - food.x, a.y - food.y) - Math.hypot(b.x - food.x, b.y - food.y));
    order.forEach((fish, i) => { fish.respondsAt = time + .05 + i * .032; });
  }
  function move(dt: number, aspect: number, whaleObstacle?: Swimmer, screenSeconds = dt) {
    time += dt;
    food.age += dt;
    const w = time * .138 - .76, m = time * .22 + 2.72;
    cruise(whale, .49 + .315 * Math.sin(w), .215 + .055 * Math.sin(w * 2 + .4),
      Math.cos(w) * .315 * .138, .35 * Math.cos(w * 2 + .4) * .315 * .138, .85 + .15 * Math.cos(w), aspect, dt, screenSeconds, .345);
    // The ray glides above the composer, then dives where the right bank opens up.
    const right = Math.max(0, Math.sin(m));
    const rayY = .265 - .065 * Math.cos(m - .45) + .022 * Math.sin(2 * m) + .22 * right ** 5;
    const rayRise = .065 * Math.sin(m - .45) + .044 * Math.cos(2 * m) + 1.10 * right ** 4 * Math.cos(m);
    const rayReach = fullTank ? .245 : .21;
    cruise(manta, .645 + rayReach * Math.sin(m), rayY,
      Math.cos(m) * rayReach * .22, rayRise * .22, .86 + .14 * Math.cos(m - .4), aspect, dt, screenSeconds, .112);
    whale.phase += dt * (2.55 + 1.05 * Math.sin(w * 2 + .35));
    manta.phase += dt * (3.0 + .65 * Math.cos(m * 2));
    jelly.phase = time * tau / 2.7;
    // Drift beside the left pane; the composer and the companion occupy the center and lower right.
    jelly.x = .105 + .025 * Math.sin(time * .18);
    jelly.y = .365 + .055 * Math.cos(time * .16) - .018 * Math.sin(jelly.phase - .5);
    jelly.tilt = .08 * Math.sin(time * .35);
    const centers = [shoalCenter(0, time, fullTank), shoalCenter(1, time, fullTank)];
    const release = clamp((6.1 - food.age) / 1.55, 0, 1);
    for (const fish of sardines) {
      const attention = clamp((time - fish.respondsAt) * 2.6, 0, 1) * release;
      const home = centers[fish.school];
      const hunting = time * .94 + fish.seed;
      const homeX = home.x + (fish.side + .017 * Math.sin(hunting)) / aspect;
      const homeY = home.y + fish.level + .014 * Math.cos(hunting * .7);
      const snackX = food.x + (.045 * Math.cos(hunting) + .24 * fish.side) / aspect;
      const snackY = food.y + .038 * Math.sin(hunting) + .21 * fish.level + .009 * Math.min(food.age, 4);
      let dx = (homeX + attention * (snackX - homeX) - fish.x) * aspect;
      let dy = homeY + attention * (snackY - homeY) - fish.y;
      const obstacle = whaleObstacle ?? (hasWhale ? whale : undefined);
      if (obstacle) {
        const wx = (fish.x - obstacle.x) * aspect, wy = fish.y - obstacle.y;
        const d = Math.hypot(wx * .60, wy * 1.45);
        if (d < .13 && d > .0001) {
          dx += wx * (.13 - d) / d; dy += wy * 2.6 * (.13 - d) / d;
        }
      }
      // Personal space keeps the school legible when many fish reach the same grain.
      for (const other of sardines) {
        const sx = (fish.x - other.x) * aspect, sy = fish.y - other.y;
        const d2 = sx * sx + sy * sy;
        if (d2 > .0000001 && d2 < .000625) {
          const push = (.025 / Math.sqrt(d2) - 1) * 1.3;
          dx += sx * push; dy += sy * push;
        }
      }
      const speedLimit = .24 + .31 * attention;
      const factor = Math.min(2.8, speedLimit / Math.max(.0001, Math.hypot(dx, dy)));
      fish.ax = dx * factor - fish.vx; fish.ay = dy * factor - fish.vy;
    }
    const inertia = 1 - Math.exp(-dt * 3.65);
    for (const fish of sardines) {
      fish.vx += fish.ax * inertia; fish.vy += fish.ay * inertia;
      fish.x = clamp(fish.x + fish.vx * dt / aspect, .034, .967);
      fish.y = clamp(fish.y + fish.vy * dt, .07, .827);
      turnToCourse(fish, fish.vx, dt, screenSeconds, .045);
      fish.tilt = clamp(Math.atan2(fish.vy, Math.abs(fish.vx) + .035) * fish.facing, -.75, .75);
      fish.phase += dt * (6.2 + 20 * Math.hypot(fish.vx, fish.vy));
    }
  }
  move(0, 1.8);
  return {whale, manta, jelly, sardines, food, get time() { return time; }, feed,
    advance(dt: number, aspect: number, whaleObstacle?: Swimmer, screenSeconds = dt) {
      // Keep steering stable on low-refresh displays and at the fastest user speed setting.
      const steps = Math.max(1, Math.ceil(dt * 60));
      for (let i = 0; i < steps; i++) move(dt / steps, Math.max(.3, aspect), whaleObstacle, screenSeconds / steps);
    }};
}
