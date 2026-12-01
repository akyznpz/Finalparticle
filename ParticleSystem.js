// 빛 입자 풀 — 스폰/갱신/렌더를 관리한다.
class ParticleSystem {
  constructor(count) {
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle());
    }
  }

  run() {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.update();
      p.display();
    }
  }
}
