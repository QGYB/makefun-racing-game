export function raceAudio() {
  let context;
  let engine;
  let volume;
  let skid;
  let skidVolume;
  let enabled = false;
  let previousLight = '';

  function toggle() {
    enabled = !enabled;
    if (!context) {
      context = new AudioContext();
      engine = context.createOscillator();
      volume = context.createGain();
      volume.gain.value = 0;
      engine.type = 'triangle';
      engine.connect(volume).connect(context.destination);
      engine.start();
      skid = context.createOscillator();
      skidVolume = context.createGain();
      skidVolume.gain.value = 0;
      skid.type = 'sawtooth';
      skid.connect(skidVolume).connect(context.destination);
      skid.start();
    }
    if (enabled) context.resume().catch(() => {});
    return enabled;
  }

  function update(race, light, paused) {
    if (!context) return;
    const now = context.currentTime;
    const running = enabled && race.phase === 'race' && !paused;
    engine.frequency.setTargetAtTime(42 + race.player.speed * 0.52, now, 0.05);
    volume.gain.setTargetAtTime(running ? 0.026 : 0, now, 0.04);
    skid.frequency.setTargetAtTime(105 + race.player.speed, now, 0.08);
    skidVolume.gain.setTargetAtTime(running ? Math.max(0, Math.abs(race.player.slip) - 0.13) * 0.045 : 0, now, 0.04);
    if (enabled && !paused && light && light !== previousLight) {
      const signal = context.createOscillator();
      const envelope = context.createGain();
      signal.frequency.value = light === 'GO' ? 880 : 440;
      envelope.gain.setValueAtTime(0.08, now);
      envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      signal.connect(envelope).connect(context.destination);
      signal.start(now);
      signal.stop(now + 0.19);
    }
    previousLight = light;
  }

  return { toggle, update };
}
