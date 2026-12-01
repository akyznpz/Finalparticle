// 개별 빛 입자 — 블랙홀에 빨려 들어가는 광자 하나를 표현한다.
class Particle {
  constructor() {
    this.noiseSeed = random(10000);
    this.reset(random(TWO_PI));
  }

  // 외곽에서 새 빛 입자로 재생성한다.
  reset(theta = random(TWO_PI)) {
    const cfg = CONFIG;
    const inner = cfg.INNER_SPAWN_R;
    const outer = cfg.OUTER_R;

    // 면적 가중 분포: 안쪽이 과밀하지 않도록
    this.r = Math.sqrt(random(inner * inner, outer * outer));

    // 반지름에 각도를 살짝 묶어 나선 팔의 씨앗을 만든다
    this.theta = theta + this.r * 0.012;
    this.size = random(cfg.DOT_MIN, cfg.DOT_MAX);
    this.omega = 0;
  }

  update() {
    const cfg = CONFIG;
    const rr = Math.max(this.r, cfg.EVENT_HORIZON_R * 0.5);
    const ratio = cfg.OUTER_R / rr;

    // 케플러 근사: 안쪽일수록 빠르게 공전
    this.omega = Math.min(cfg.OMEGA_K * 0.02 * Math.pow(ratio, 1.15), 0.32);
    this.theta += this.omega;

    // 안쪽일수록 강하게 빨려 들어간다
    this.r -= cfg.INFALL_RATE * 4 * Math.pow(ratio, 0.85);

    // 미세 난류로 기계적인 완벽한 원을 깬다
    this.r += (noise(this.noiseSeed, frameCount * 0.004) - 0.5) * 0.6;
    this.theta += (noise(this.noiseSeed + 50, frameCount * 0.004) - 0.5) * 0.004;

    // 사건의 지평선에 닿으면 삼켜진 뒤 외곽에서 다시 태어난다
    if (this.r <= cfg.EVENT_HORIZON_R * 1.05) {
      this.reset();
    }
  }

  display() {
    const cfg = CONFIG;

    // 0 = 외곽, 1 = 중심
    const t = constrain(
      (this.r - cfg.EVENT_HORIZON_R) / (cfg.OUTER_R - cfg.EVENT_HORIZON_R),
      0,
      1
    );
    const temp = 1 - t;
    const col = lightColor(temp);

    // 지평선 직전 섬광
    const near = 1 - constrain(
      (this.r - cfg.EVENT_HORIZON_R) / (cfg.EVENT_HORIZON_R * 2.5),
      0,
      1
    );

    let alpha = 55 + 200 * Math.pow(temp, 1.35) + near * 140;
    alpha = constrain(alpha, 0, 255);

    const s = this.size * (1 + near * 0.9);
    const x = Math.cos(this.theta) * this.r;
    const y = Math.sin(this.theta) * this.r;

    noStroke();
    fill(col[0], col[1], col[2], alpha);
    circle(x, y, s);
  }
}

// 온도(0~1)에 따른 빛 색 보간 (할당 없이 재사용)
const _lightCol = [0, 0, 0];
function lightColor(temp) {
  const cfg = CONFIG;
  let a, b, t;
  if (temp < 0.5) {
    a = cfg.LIGHT_OUTER;
    b = cfg.LIGHT_MID;
    t = temp / 0.5;
  } else {
    a = cfg.LIGHT_MID;
    b = cfg.LIGHT_INNER;
    t = (temp - 0.5) / 0.5;
  }
  _lightCol[0] = a[0] + (b[0] - a[0]) * t;
  _lightCol[1] = a[1] + (b[1] - a[1]) * t;
  _lightCol[2] = a[2] + (b[2] - a[2]) * t;
  return _lightCol;
}
