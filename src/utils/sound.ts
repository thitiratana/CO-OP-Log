/**
 * Plays clean, retro 8-bit sound effects using the browser's Web Audio API.
 * Safely wraps execution inside a user-interaction handler to comply with browser autoplay policies.
 */

// Safe helper to check if running in a browser environment
const isBrowser = typeof window !== 'undefined';

function getAudioContext(): AudioContext | null {
  if (!isBrowser) return null;
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  return AudioContextClass ? new AudioContextClass() : null;
}

/**
 * Plays a retro tone with simple synth structures.
 */
export function playSound(type: 'complete' | 'levelUp' | 'buy' | 'click' | 'delete') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'click') {
      // Short click sound
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.08);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } 
    else if (type === 'complete') {
      // Classic quick 8-bit upbeat sound (e.g. C5 -> E5 -> G5)
      osc.type = 'square';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      osc.frequency.setValueAtTime(1046.50, now + 0.24); // C6
      
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } 
    else if (type === 'levelUp') {
      // Epic rising level up arpeggio
      osc.type = 'sawtooth';
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00];
      const duration = 0.05;
      
      notes.forEach((freq, idx) => {
        osc.frequency.setValueAtTime(freq, now + idx * duration);
      });
      
      // Add a second vibrato oscillator for a rich legacy sound
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(15, now);
      lfoGain.gain.setValueAtTime(20, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + 0.6);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.setValueAtTime(0.12, now + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.8);
      
      osc.start(now);
      osc.stop(now + 0.8);
    } 
    else if (type === 'buy') {
      // Golden coin sound (two high pitches)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now); // B5
      osc.frequency.setValueAtTime(1318.51, now + 0.07); // E6
      
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      
      osc.start(now);
      osc.stop(now + 0.25);
    }
    else if (type === 'delete') {
      // Disappointing descending soft buzz
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(80, now + 0.25);
      
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch (error) {
    // Fail silently so it never breaks the user experience if browser denies context
    console.warn('Audio context blocked or not supported on this platform: ', error);
  }
}
