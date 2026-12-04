// ship.js — the survey ship: Newtonian thrust, gravity wells, planet
// and asteroid collisions, docking at Helio Station. The ship drifts;
// only thrust (and gravity) changes velocity, so every burn is a
// decision about fuel.
import { damageHull } from './resources.js';
import { onDocked } from './hazards.js';
import { addTrauma, spawnBurst, spawnThrust } from './particles.js';

export function createShip() {
  return {
    x: 0, y: -120, // launched just clear of Helio Station
    vx: 0, vy: 0,
    angle: -Math.PI / 2, // nose up at launch
    radius: 12,
    thrusting: false,
    docked: false,
    dockCooldown: 0,
  };
}

const THRUST = 260; // px/s^2 at full burn
const MAX_SPEED = 460;
const FUEL_BURN = 6; // fuel per second at full thrust

// Directional thrust from WASD / arrows. Screen directions, so the
// ship goes where the key points, and the nose follows the velocity.
export function updateShip(G, dt) {
  const ship = G.ship;
  if (ship.docked) {
    // Any thrust key undocks; the station gives a gentle push clear.
    if (G.input.thrustX !== 0 || G.input.thrustY !== 0) {
      ship.docked = false;
      ship.dockCooldown = 1.2;
      const away = Math.atan2(ship.y - 0, ship.x - 0);
      ship.vx = Math.cos(away) * 40;
      ship.vy = Math.sin(away) * 40;
      G.audio.playClunk();
      G.log('Undocked from Helio Station.', 'info');
    }
    return;
  }
  if (ship.dockCooldown > 0) ship.dockCooldown -= dt;

  // --- thrust ---
  const ix = G.input.thrustX;
  const iy = G.input.thrustY;
  const mag = Math.hypot(ix, iy);
  ship.thrusting = false;
  if (mag > 0 && G.res.fuel > 0) {
    const nx = ix / mag;
    const ny = iy / mag;
    ship.vx += nx * THRUST * dt;
    ship.vy += ny * THRUST * dt;
    G.res.fuel = Math.max(0, G.res.fuel - FUEL_BURN * dt);
    ship.thrusting = true;
    spawnThrust(G);
  }

  // --- gravity wells: every visible planet pulls, stronger up close ---
  for (const p of G.system.planets) {
    if (p.hidden && !p.revealed) continue;
    const dx = p.x - ship.x;
    const dy = p.y - ship.y;
    const d2 = dx * dx + dy * dy;
    const d = Math.sqrt(d2) || 1;
    const pullRange = p.r * 5;
    if (d < pullRange && d > p.r * 0.6) {
      let pull = p.gravity / d2;
      if (pull > 260) pull = 260; // cap: slingshot, not a trap
      ship.vx += (dx / d) * pull * dt;
      ship.vy += (dy / d) * pull * dt;
    }
  }

  // --- soft speed cap keeps the ship controllable at full burn ---
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MAX_SPEED) {
    ship.vx = (ship.vx / speed) * MAX_SPEED;
    ship.vy = (ship.vy / speed) * MAX_SPEED;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // Soft edge of the charted Reach: drifting past 2200 from the centre
  // meets a gentle push home, so the ship can never be lost off-map.
  const fromHome = Math.hypot(ship.x, ship.y);
  if (fromHome > 2200) {
    const nx = -ship.x / fromHome;
    const ny = -ship.y / fromHome;
    ship.vx += nx * 120 * dt;
    ship.vy += ny * 120 * dt;
  }

  // Nose follows the velocity once we are really moving.
  if (speed > 30) {
    const target = Math.atan2(ship.vy, ship.vx);
    let diff = target - ship.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ship.angle += diff * Math.min(1, dt * 8);
  }

  // --- planet collisions: bounce off, pay hull for hard impacts ---
  for (const p of G.system.planets) {
    if (p.hidden && !p.revealed) continue;
    const dx = ship.x - p.x;
    const dy = ship.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    const min = p.r + ship.radius;
    if (d < min) {
      const nx = dx / d;
      const ny = dy / d;
      const impact = Math.abs(ship.vx * nx + ship.vy * ny);
      ship.x = p.x + nx * min;
      ship.y = p.y + ny * min;
      // Reflect the inward velocity, damped.
      const dot = ship.vx * nx + ship.vy * ny;
      if (dot < 0) {
        ship.vx -= 1.6 * dot * nx;
        ship.vy -= 1.6 * dot * ny;
      }
      if (impact > 60) {
        const dmg = Math.min(30, Math.round(impact * 0.08));
        damageHull(G, dmg, `Impact with ${p.name}`);
        spawnBurst(G, ship.x, ship.y, '#ffb060', 14);
        addTrauma(G, 0.5);
        G.audio.playThud();
      }
    }
  }

  // --- docking: slow and close to Helio Station latches on ---
  const helio = G.system.planets[0];
  const hd = Math.hypot(ship.x - helio.x, ship.y - helio.y);
  if (ship.dockCooldown <= 0 && hd < helio.r + 42 && speed < 90) {
    ship.docked = true;
    ship.vx = 0;
    ship.vy = 0;
    ship.x = helio.x;
    ship.y = helio.y - (helio.r + ship.radius + 4);
    ship.angle = -Math.PI / 2;
    G.audio.playClunk();
    G.log('Docked at Helio Station. Hold E to refuel, keys 1-3 for upgrades.', 'gold');
    onDocked(G);
  }
}

// Distance from the ship to a point, in world units.
export function distanceTo(G, x, y) {
  return Math.hypot(G.ship.x - x, G.ship.y - y);
}
