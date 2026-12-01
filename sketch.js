// 전역 파라미터 (PROJECT.md 5절)
const CONFIG = {
  PARTICLE_COUNT: 3200,
  OUTER_R: 400,
  INNER_SPAWN_R: 120,
  EVENT_HORIZON_R: 40,
  PHOTON_RING_R: 94,
  OMEGA_K: 0.9,
  INFALL_RATE: 0.06,
  TRAIL_ALPHA: 10,
  DOT_MIN: 0.55,
  DOT_MAX: 2.2,
  LIGHT_OUTER: [255, 188, 62],
  LIGHT_MID: [255, 226, 110],
  LIGHT_INNER: [255, 252, 232],
  FLASH_BOOST: 1.6,
  PIXEL_DENSITY: 1,
};

let system;
let stars = [];
const center = { x: 0, y: 0 };

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(CONFIG.PIXEL_DENSITY);
  noStroke();
  computeLayout();
  buildStars();
  system = new ParticleSystem(CONFIG.PARTICLE_COUNT);
  background(0);
}

function computeLayout() {
  center.x = width / 2;
  center.y = height / 2;

  const m = Math.min(width, height);
  CONFIG.OUTER_R = m * 0.47;
  CONFIG.INNER_SPAWN_R = CONFIG.OUTER_R * 0.12;
  CONFIG.EVENT_HORIZON_R = m * 0.045;
  CONFIG.PHOTON_RING_R = CONFIG.EVENT_HORIZON_R * 2.35;
}

function buildStars() {
  stars = [];
  const count = 160;
  for (let i = 0; i < count; i++) {
    stars.push({
      x: random(width),
      y: random(height),
      size: random(0.4, 1.4),
      base: random(20, 120),
      phase: random(TWO_PI),
      speed: random(0.005, 0.02),
    });
  }
}

function draw() {
  // 잔상: 완전히 지우지 않고 옅게 덮어 빛의 궤적을 남긴다
  noStroke();
  fill(0, CONFIG.TRAIL_ALPHA);
  rect(0, 0, width, height);

  drawStars();

  push();
  translate(center.x, center.y);

  blendMode(ADD);
  system.run();          // 노란 빛 입자
  drawCoreGlow();        // 중심부 은은한 발광
  drawPhotonRing();      // 광자 고리
  blendMode(BLEND);

  pop();

  drawEventHorizon();    // 가장 앞: 검은 원판
}

function drawStars() {
  noStroke();
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const a = s.base * (0.65 + 0.35 * Math.sin(frameCount * s.speed + s.phase));
    fill(255, 250, 235, a);
    circle(s.x, s.y, s.size);
  }
}

function drawCoreGlow() {
  const cfg = CONFIG;
  const pulse = 0.85 + 0.15 * Math.sin(frameCount * 0.02);
  const layers = 14;

  // 원반과 같은 평면으로 부드럽게 퍼지는 중심 발광
  for (let i = layers; i >= 1; i--) {
    const t = i / layers;
    const r = cfg.EVENT_HORIZON_R * (1.25 + t * 2.0);
    const a = 2.4 * (1 - t) * pulse;
    fill(cfg.LIGHT_MID[0], cfg.LIGHT_MID[1], cfg.LIGHT_MID[2], a);
    circle(0, 0, r * 2);
  }
}

function drawPhotonRing() {
  const cfg = CONFIG;
  const pulse = 0.8 + 0.2 * Math.sin(frameCount * 0.03);

  // 넓게 번지는 부드러운 광자 고리 (동심원 밴딩 최소화)
  noFill();
  const layers = 8;
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1);
    const r = cfg.PHOTON_RING_R + t * cfg.EVENT_HORIZON_R * 0.8;
    const a = 20 * (1 - t) * pulse;
    const w = 3 + t * 14;
    stroke(255, 238, 175, a);
    strokeWeight(w);
    circle(0, 0, r * 2);
  }

  // 중심의 또렷한 한 줄
  stroke(255, 244, 200, 85 * pulse);
  strokeWeight(1.4);
  circle(0, 0, cfg.PHOTON_RING_R * 2);

  noStroke();
}

function drawEventHorizon() {
  const cfg = CONFIG;
  push();
  translate(center.x, center.y);

  // 완전히 검은 사건의 지평선
  fill(0);
  noStroke();
  circle(0, 0, cfg.EVENT_HORIZON_R * 2);

  // 경계를 살짝 부드럽게 하는 어두운 테두리
  noFill();
  stroke(0, 0, 0, 200);
  strokeWeight(cfg.EVENT_HORIZON_R * 0.14);
  circle(0, 0, cfg.EVENT_HORIZON_R * 2.04);
  noStroke();

  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  computeLayout();
  buildStars();
  background(0);
}

function keyPressed() {
  if (key === " ") {
    noLoop();
  }
  if (key === "r" || key === "R") {
    system = new ParticleSystem(CONFIG.PARTICLE_COUNT);
    background(0);
  }
}

function keyReleased() {
  if (key === " ") {
    loop();
  }
}
