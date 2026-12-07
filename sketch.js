/* ============================================================================
   A Windy Day — Living Sketches (Week 8)
   ----------------------------------------------------------------------------
   Four things drawn by hand, each animated frame by frame:

     • paper plane  — 4 frames
     • kite         — 4 frames
     • fish         — 3 frames + 1 ripple frame
     • balloon      — 4 frames

   The frames live in arrays.  The plane and kite cycle their frames with time,
   the fish with its swim cycle, the balloon with the wind strength.  The whole
   scene is pushed around by a wind that follows the mouse; clicking sends a
   gust that spins the plane, tugs the kite and makes the fish jump.

   Frames were scanned on paper, cleaned to transparent PNGs and normalised to
   a 900 × 900 canvas so they can be swapped without the characters jumping.
   ========================================================================== */

const SCAN = 900;
const KITE_TOP = 120;      // y of the kite's top vertex in its 900 canvas
const BALLOON_TOP = 100;   // y of the balloon's head in its 900 canvas

let planeFrames = [];
let kiteFrames = [];
let fishFrames = [];
let balloonFrames = [];
let rippleFrame;

let plane;
let kite;
let fish;
let balloon;

let clouds = [];
let blades = [];
let meadowFlowers = [];
let ripples = [];
let drift = [];

let wind = 0;
let gust = 0;
let gustDir = 1;
let t = 0;
let ready = false;
let interacted = false;
let hintHidden = false;

let bg;
let unit = 1;
let horizon = 0;
let pond = {};

/* ---------------------------------------------------------------- loading -- */

async function setup() {
  const c = createCanvas(windowWidth, windowHeight);
  c.parent("sketch");
  pixelDensity(Math.min(2, window.devicePixelRatio || 1));
  imageMode(CENTER);

  const jobs = [];
  for (let i = 0; i < 4; i++) jobs.push(loadImage(`assets/drawings/plane_${i}.png`));
  for (let i = 0; i < 4; i++) jobs.push(loadImage(`assets/drawings/kite_${i}.png`));
  for (let i = 0; i < 3; i++) jobs.push(loadImage(`assets/drawings/fish_${i}.png`));
  for (let i = 0; i < 4; i++) jobs.push(loadImage(`assets/drawings/balloon_${i}.png`));
  jobs.push(loadImage("assets/drawings/ripple_0.png"));

  let scans;
  try {
    scans = await Promise.all(jobs);
  } catch (err) {
    console.error(err);
    drawLoadError();
    return;
  }

  planeFrames = scans.slice(0, 4);
  kiteFrames = scans.slice(4, 8);
  fishFrames = scans.slice(8, 11);
  balloonFrames = scans.slice(11, 15);
  rippleFrame = scans[15];

  layout();
  resetScene();
  buildBackground();
  buildScenery();

  ready = true;
  setTimeout(() => document.getElementById("hud").classList.add("dim"), 7000);
  setTimeout(() => hideHint(), 14000);
}

function drawLoadError() {
  document.getElementById("hud")?.classList.add("dim");
  document.getElementById("hint")?.classList.add("dim");
  clear();
  background(244, 237, 220);
  noStroke();
  fill(58, 50, 40);
  textAlign(CENTER, CENTER);
  textSize(Math.min(22, width / 26));
  text("The drawings could not be loaded.\n\nServe this folder through a local server —\nsee README.md for the one-line command.", width / 2, height / 2);
}

/* ----------------------------------------------------------------- layout -- */

function layout() {
  unit = constrain(Math.min(width / 1440, height / 900), 0.5, 1.6);
  horizon = height * 0.62;
  pond = {
    x: width * 0.205,
    y: height * 0.845,
    rx: width * 0.165,
    ry: height * 0.058,
  };
}

function resetScene() {
  plane = {
    x: width * 0.4,
    y: height * 0.33,
    angle: 0,
    frame: 0,
    flip: 1,
    spinT: -1,
    spinDir: 1,
  };
  kite = {
    x: width * 0.74,
    y: height * 0.12,
    angle: 0,
    frame: 0,
  };
  fish = {
    x: pond.x,
    y: pond.y,
    dir: 1,
    frame: 0,
    jump: -1,
    nextJump: 6,
  };
  balloon = {
    x: width * 0.84,
    y: height * 0.62,
    frame: 0,
    angle: 0,
  };
  ripples = [];
  drift = [];
  for (let i = 0; i < 10; i++) {
    drift.push({
      x: random(width),
      y: random(height * 0.15, height * 0.75),
      s: random(1, 2.4) * unit,
      phase: random(TWO_PI),
    });
  }
}

/* -------------------------------------------------------------- background -- */

function buildBackground() {
  bg = createGraphics(width, height);
  bg.pixelDensity(1);
  bg.noStroke();

  const skyTop = [214, 230, 238];
  const skyLow = [246, 238, 219];
  for (let y = 0; y < horizon; y += 2) {
    const k = y / horizon;
    bg.fill(
      lerp(skyTop[0], skyLow[0], k),
      lerp(skyTop[1], skyLow[1], k),
      lerp(skyTop[2], skyLow[2], k)
    );
    bg.rect(0, y, width, 2);
  }

  // soft watercolour blooms in the sky
  for (let i = 0; i < 12; i++) {
    const warm = i % 3 === 0;
    bg.fill(warm ? 246 : 208, warm ? 221 : 230, warm ? 190 : 238, random(5, 12));
    bg.ellipse(random(width), random(height * 0.05, horizon * 0.9),
      random(width * 0.12, width * 0.34), random(height * 0.06, height * 0.18));
  }

  // sun
  const sx = width * 0.9;
  const sy = height * 0.1;
  const sr = 42 * unit + 8;
  for (let i = 8; i > 0; i--) {
    bg.noStroke();
    bg.fill(250, 229, 172, 5);
    bg.circle(sx, sy, sr * 2 + i * 14 * unit);
  }
  bg.fill(247, 225, 164);
  bg.circle(sx, sy, sr * 2);
  bg.noFill();
  bg.stroke(203, 172, 112, 130);
  bg.strokeWeight(1.6 * unit);
  bg.circle(sx, sy, sr * 2 + 7 * unit);
  bg.noStroke();

  // hills
  drawRidge(bg, height * 0.585, 30 * unit, [206, 215, 190], 1.2);
  drawRidge(bg, height * 0.632, 22 * unit, [195, 207, 176], 3.4);

  // meadow
  bg.noStroke();
  bg.fill(224, 229, 201);
  bg.rect(0, horizon, width, height - horizon);
  bg.fill(216, 222, 188);
  bg.rect(0, height * 0.8, width, height * 0.2);

  // reeds at the edge of the pond
  for (let i = 0; i < 6; i++) {
    const rx = pond.x - pond.rx * 0.92 + i * 7 * unit;
    const ry = pond.y + pond.ry * 0.25;
    bg.stroke(112, 128, 88, 190);
    bg.strokeWeight(1.3 * unit);
    bg.line(rx, ry, rx + Math.sin(i * 2.1) * 10 * unit - 4 * unit, ry - (34 + i * 7) * unit);
    bg.noStroke();
    bg.fill(140, 130, 90, 180);
    bg.ellipse(rx + Math.sin(i * 2.1) * 10 * unit - 4 * unit, ry - (34 + i * 7) * unit, 4 * unit, 9 * unit);
  }

  // pond
  bg.fill(204, 225, 228);
  bg.stroke(151, 176, 168, 190);
  bg.strokeWeight(2 * unit);
  bg.ellipse(pond.x, pond.y, pond.rx * 2, pond.ry * 2);
  bg.noStroke();

  // a few water lines inside the pond
  bg.noFill();
  bg.stroke(160, 186, 181, 90);
  bg.strokeWeight(1.2 * unit);
  for (let i = 0; i < 3; i++) {
    bg.arc(pond.x - pond.rx * 0.25 + i * pond.rx * 0.18, pond.y + pond.ry * 0.15,
      pond.rx * (0.6 + i * 0.16), pond.ry * (0.9 + i * 0.2), 0.2, 2.6);
  }
  bg.noStroke();


}

function drawRidge(g, baseY, amp, col, phase) {
  const pts = [];
  for (let x = -30; x <= width + 30; x += 12) {
    const y = baseY + Math.sin(x * 0.0038 + phase) * amp + Math.sin(x * 0.0115 + phase * 1.7) * amp * 0.32;
    pts.push([x, y]);
  }
  g.noStroke();
  g.fill(col[0], col[1], col[2]);
  g.beginShape();
  g.vertex(-30, height);
  for (const p of pts) g.vertex(p[0], p[1]);
  g.vertex(width + 30, height);
  g.endShape(CLOSE);

  g.noFill();
  g.stroke(93, 88, 68, 55);
  g.strokeWeight(1.4 * unit);
  g.beginShape();
  for (const p of pts) g.vertex(p[0], p[1]);
  g.endShape();
}

function buildScenery() {
  clouds = [];
  blades = [];
  meadowFlowers = [];

  const cloudSpots = [
    [0.46, 0.13, 50], [0.63, 0.23, 38], [0.3, 0.36, 30], [0.7, 0.42, 28],
  ];
  for (const [cx, cy, s] of cloudSpots) {
    clouds.push({
      x: width * cx + random(-30, 30),
      y: height * cy + random(-10, 10),
      s: (s + random(10)) * unit,
      speed: 0.12 + random(0.1),
      alpha: random(140, 190),
    });
  }

  const n = floor(constrain(width / 3.8, 160, 380));
  let guard = 0;
  while (blades.length < n && guard++ < n * 8) {
    const x = random(width);
    const y = random(horizon + 10, height * 0.99);
    if (inPond(x, y, 1.05)) continue;
    blades.push({
      x, y,
      h: random(9, 30) * unit,
      lean: random(-8, 8) * unit,
      phase: random(TWO_PI),
      w: random(1.1, 1.9) * unit,
      tone: random(120, 150),
    });
  }
  blades.sort((a, b) => a.y - b.y);

  for (let i = 0; i < 16; i++) {
    const x = random(width * 0.04, width * 0.96);
    const y = random(horizon + 30, height * 0.96);
    if (inPond(x, y, 1.2)) continue;
    meadowFlowers.push({
      x, y,
      r: random(2.2, 4.2) * unit,
      phase: random(TWO_PI),
      warm: random() < 0.5,
    });
  }
}

function inPond(x, y, k = 1) {
  const dx = (x - pond.x) / (pond.rx * k);
  const dy = (y - pond.y) / (pond.ry * k);
  return dx * dx + dy * dy < 1;
}

/* --------------------------------------------------------------- behaviour -- */

function updateWind(dt) {
  let target;
  if (interacted) {
    target = map(mouseX, 0, width, -1, 1, true);
  } else {
    target = Math.sin(t * 0.32) * 0.35;
  }
  target += gust * gustDir * 0.55;
  wind = lerp(wind, target, 0.05 * dt);
  gust = Math.max(0, gust - 0.011 * dt);
}

function updatePlane(dt) {
  const nx = width * (0.38 + 0.22 * Math.sin(t * 0.22)) + wind * 40 * unit;
  const ny = height * (0.36 + 0.07 * Math.sin(t * 0.37 + 1.4)) + Math.sin(t * 1.5) * 8 * unit;
  const dx = nx - plane.x;
  const dy = ny - plane.y;
  if (Math.abs(dx) + Math.abs(dy) > 0.4) {
    plane.angle = lerp(plane.angle, Math.atan2(dy, dx), 0.12);
    if (Math.abs(dx) > 0.6) plane.flip = dx > 0 ? -1 : 1;
  }
  plane.x = nx;
  plane.y = ny;
  plane.frame = Math.floor(t * 2.8) % 4;

  if (plane.spinT >= 0) {
    plane.spinT += dt / 55;
    if (plane.spinT >= 1) plane.spinT = -1;
  }
}

function updateKite(dt) {
  kite.x = width * 0.74 + wind * 55 * unit + Math.sin(t * 0.5) * 6;
  kite.y = height * 0.12 + Math.sin(t * 1.25) * 10 * unit + gust * 18 * unit;
  kite.angle = wind * 0.3 + Math.sin(t * 0.9) * 0.06;
  kite.frame = Math.floor(t * 2.2 + Math.abs(wind) * 2) % 4;
}

function updateFish(dt) {
  fish.x = pond.x + Math.sin(t * 0.5) * pond.rx * 0.55;
  fish.y = pond.y + 5 * unit + Math.sin(t * 1.3) * 3 * unit;
  const d = Math.cos(t * 0.5);
  if (Math.abs(d) > 0.08) fish.dir = d > 0 ? 1 : -1;
  fish.frame = Math.floor(t * 2.4) % 3;

  fish.nextJump -= dt / 60;
  if (fish.jump < 0 && fish.nextJump <= 0) startFishJump();

  if (fish.jump >= 0) {
    fish.jump += dt / 75;
    if (fish.jump >= 1) {
      fish.jump = -1;
      fish.nextJump = random(7, 12);
      ripples.push({ x: fish.x, y: pond.y + 8 * unit, age: 0 });
    }
  }
}

function startFishJump() {
  if (fish.jump >= 0) return;
  fish.jump = 0;
  ripples.push({ x: fish.x, y: pond.y + 8 * unit, age: 0 });
}

function updateBalloon(dt) {
  const target = constrain(Math.abs(wind) * 2.4 + gust * 3, 0, 3);
  balloon.frame = lerp(balloon.frame, target, 0.09 * dt);
  balloon.angle = wind * 0.08 + Math.sin(t * 0.9) * 0.015;
  balloon.x = width * 0.84 + wind * 22 * unit + Math.sin(t * 0.5) * 6;
  balloon.y = height * 0.57 + Math.sin(t * 1.1) * 8 * unit;
}

function updateClouds(dt) {
  for (const c of clouds) {
    c.x += (0.12 + wind * 0.55) * c.speed * unit * dt;
    if (c.x > width + c.s * 2.4) c.x = -c.s * 2.4;
    if (c.x < -c.s * 2.4) c.x = width + c.s * 2.4;
  }
}

function updateRipples(dt) {
  for (let i = ripples.length - 1; i >= 0; i--) {
    ripples[i].age += dt / 70;
    if (ripples[i].age >= 1) ripples.splice(i, 1);
  }
  for (const d of drift) {
    d.x += (8 + wind * 26) * d.s * 0.08 * dt;
    d.y += Math.sin(t * 0.8 + d.phase) * 0.25 * dt;
    if (d.x > width + 20) d.x = -20;
    if (d.x < -20) d.x = width + 20;
  }
}

/* -------------------------------------------------------------------- draw -- */

function draw() {
  if (!ready) return;
  clear();
  const dt = Math.min(deltaTime, 50) / 16.667;
  t += Math.min(deltaTime, 50) / 1000;

  updateWind(dt);
  updatePlane(dt);
  updateKite(dt);
  updateFish(dt);
  updateBalloon(dt);
  updateClouds(dt);
  updateRipples(dt);

  image(bg, width / 2, height / 2, width, height);

  drawClouds();
  drawGrass();
  drawMeadowFlowers();
  drawRipples();
  drawFish();
  drawBalloon();
  drawKite();
  drawPlane();
  drawDrift();
  drawGustLines();
  drawBorder();
}

function drawClouds() {
  noStroke();
  for (const c of clouds) {
    const s = c.s;
    fill(252, 248, 238, c.alpha);
    ellipse(c.x - s * 0.7, c.y + s * 0.1, s * 1.1, s * 0.75);
    ellipse(c.x, c.y - s * 0.15, s * 1.5, s * 0.95);
    ellipse(c.x + s * 0.75, c.y + s * 0.08, s * 1.0, s * 0.7);
    noFill();
    stroke(199, 190, 170, 80);
    strokeWeight(1.1 * unit);
    arc(c.x, c.y - s * 0.15, s * 1.5, s * 0.95, Math.PI, TWO_PI);
    noStroke();
  }
}

function drawGrass() {
  for (const g of blades) {
    const sway = (g.lean * 0.4 + wind * 9 * unit) * (0.5 + 0.5 * Math.sin(t * 1.2 + g.phase));
    stroke(g.tone, g.tone + 8, 100, 165);
    strokeWeight(g.w);
    noFill();
    bezier(
      g.x, g.y,
      g.x + g.lean * 0.2, g.y - g.h * 0.5,
      g.x + g.lean * 0.7 + sway * 0.6, g.y - g.h * 0.85,
      g.x + g.lean + sway, g.y - g.h
    );
  }
  noStroke();
}

function drawMeadowFlowers() {
  noStroke();
  for (const f of meadowFlowers) {
    const sway = wind * 2.5 * unit * Math.sin(t + f.phase);
    fill(f.warm ? 247 : 252, f.warm ? 224 : 248, f.warm ? 170 : 220, 220);
    circle(f.x + sway, f.y, f.r * 2);
    fill(218, 186, 96, 220);
    circle(f.x + sway, f.y, f.r * 0.8);
  }
}

function drawRipples() {
  for (const r of ripples) {
    const a = 1 - r.age;
    const s = (0.55 + r.age * 0.9) * 300 * unit;
    push();
    tint(255, 190 * a);
    image(rippleFrame, r.x, r.y, s, s);
    pop();
  }
  noTint();
}

function drawFish() {
  let y = fish.y;
  if (fish.jump >= 0) {
    y -= Math.sin(constrain(fish.jump, 0, 1) * PI) * 130 * unit;
  }
  push();
  translate(fish.x, y);
  scale(fish.dir, 1);
  image(fishFrames[Math.abs(fish.frame) % fishFrames.length], 0, 0, 330 * unit, 330 * unit);
  pop();
}

function drawBalloon() {
  const size = 310 * unit;
  const k = size / SCAN;
  const idx = constrain(Math.round(balloon.frame), 0, balloonFrames.length - 1);
  push();
  translate(balloon.x, balloon.y);
  rotate(balloon.angle);
  image(balloonFrames[idx], 0, (BALLOON_TOP - SCAN / 2) * -1 * k, size, size);
  pop();
}

const KITE_ORDER = [0, 1, 3, 1];

function drawKite() {
  const size = 610 * unit;
  const k = size / SCAN;
  const fi = KITE_ORDER[Math.abs(kite.frame) % KITE_ORDER.length];
  push();
  translate(kite.x, kite.y);
  rotate(kite.angle);
  image(kiteFrames[fi],
    0, (KITE_TOP - SCAN / 2) * -1 * k, size, size);
  pop();
}

function drawPlane() {
  const size = 480 * unit;
  let extra = 0;
  if (plane.spinT >= 0) {
    extra = easeOutCubic(constrain(plane.spinT, 0, 1)) * TWO_PI * plane.spinDir;
  }
  push();
  translate(plane.x, plane.y);
  rotate(plane.angle * 0.4 + extra);
  scale(plane.flip, 1);
  image(planeFrames[plane.frame], 0, 0, size, size);
  pop();
}

function drawDrift() {
  noStroke();
  for (const d of drift) {
    fill(110, 100, 80, 60 + 40 * Math.sin(t + d.phase));
    circle(d.x, d.y, d.s);
  }
}

function drawGustLines() {
  if (gust < 0.06) return;
  noFill();
  stroke(95, 86, 70, 70 * gust);
  strokeWeight(1.4 * unit);
  for (let i = 0; i < 4; i++) {
    const y = height * (0.2 + i * 0.13) + Math.sin(t * 2 + i) * 8;
    const x = ((t * 220 * gustDir + i * 260) % (width + 300)) - 150;
    bezier(x, y, x + 60, y - 14, x + 150, y + 12, x + 220, y - 2);
  }
  noStroke();
}

function drawBorder() {
  noFill();
  stroke(78, 68, 52, 70);
  strokeWeight(1.1);
  rect(14, 14, width - 28, height - 28);
  stroke(78, 68, 52, 35);
  rect(21, 21, width - 42, height - 42);
  noStroke();
}

/* ------------------------------------------------------------------- input -- */

function mouseMoved() {
  interacted = true;
  if (!hintHidden) setTimeout(hideHint, 2400);
}

function mousePressed() {
  interacted = true;
  hideHint();
  sendGust();
}

function touchStarted() {
  interacted = true;
  hideHint();
  sendGust();
  return false;
}

function sendGust() {
  gust = 1;
  gustDir = random([-1, 1]);
  plane.spinDir = gustDir;
  plane.spinT = 0;
  startFishJump();
}

function hideHint() {
  if (hintHidden) return;
  hintHidden = true;
  document.getElementById("hint")?.classList.add("dim");
}

function windowResized() {
  const oldW = width;
  const oldH = height;
  resizeCanvas(windowWidth, windowHeight);
  layout();
  buildBackground();
  buildScenery();

  if (plane) {
    plane.x = (plane.x / oldW) * width;
    plane.y = (plane.y / oldH) * height;
    kite.x = (kite.x / oldW) * width;
    kite.y = (kite.y / oldH) * height;
    fish.x = (fish.x / oldW) * width;
    balloon.x = (balloon.x / oldW) * width;
    balloon.y = (balloon.y / oldH) * height;
  }
}

function easeOutCubic(x) {
  return 1 - Math.pow(1 - x, 3);
}
