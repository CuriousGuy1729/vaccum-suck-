import { controls, useGame } from "./store";
let started = false;
export function startAudio() {
  if (started) return;
  started = true;
  try {
    const A = window.AudioContext;
    const ctx = (window as any).__audio || ((window as any).__audio = new A());
    ctx.resume();
    const osc = ctx.createOscillator(),
      motor = ctx.createGain(),
      filter = ctx.createBiquadFilter();
    osc.type = "sawtooth";
    osc.frequency.value = 45;
    filter.type = "lowpass";
    filter.frequency.value = 180;
    osc.connect(filter);
    filter.connect(motor);
    motor.connect(ctx.destination);
    motor.gain.value = 0;
    osc.start();
    const ambient = ctx.createGain();
    ambient.gain.value = 0;
    ambient.connect(ctx.destination);
    [130.81, 164.81, 196, 261.63].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      o.detune.value = i * 2;
      const g = ctx.createGain();
      g.gain.value = 0.09;
      o.connect(g);
      g.connect(ambient);
      o.start();
    });
    setInterval(() => {
      const s = useGame.getState();
      const active = s.screen === "play";
      const suction =
        active && (s.sucking || controls.suck || controls.keys.has(" "));
      motor.gain.setTargetAtTime(
        active ? s.sound * (suction ? 0.035 : 0.003) : 0,
        ctx.currentTime,
        0.15,
      );
      osc.frequency.setTargetAtTime(
        suction ? 65 + s.levels[0] * 10 : 34,
        ctx.currentTime,
        0.18,
      );
      filter.frequency.setTargetAtTime(
        suction ? 350 : 100,
        ctx.currentTime,
        0.15,
      );
      ambient.gain.setTargetAtTime(s.music * 0.12, ctx.currentTime, 0.5);
    }, 100);
  } catch {
    started = false;
  }
}
window.addEventListener("pointerdown", startAudio);
window.addEventListener("keydown", startAudio);
