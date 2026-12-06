export function createClickPlayer() {
  let audioCtx: AudioContext | null = null;

  const play = () => {
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') {
        void audioCtx.resume().catch(() => {});
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 240;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      gain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.02);
      osc.stop(audioCtx.currentTime + 0.07);
    } catch {
      // Ignore Web Audio errors when restricted by autoplay policies
    }
  };

  const dispose = () => {
    if (audioCtx) {
      void audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };

  return { play, dispose };
}
