import { useEffect, useState } from 'react';
import { useStore } from '../state/store';
import { walkState } from '../state/walkState';

const coarse = () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

/** Erkin yurish rejimidagi yordamchi panel: boshqaruv tugmalari, tezlik va markaziy nishon */
export function WalkHud() {
  const walkthrough = useStore((s) => s.walkthrough);
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    walkState.listeners.add(f);
    return () => {
      walkState.listeners.delete(f);
    };
  }, []);
  if (!walkthrough || coarse()) return null;
  const { locked, speed } = walkState;
  return (
    <>
      {locked && <div className="walk-crosshair" aria-hidden />}
      <div className={`walk-hud glass ${locked ? 'is-locked' : ''}`} role="note">
        {!locked && <div className="walk-hud-title">Sahnani bosing — sichqoncha bilan atrofga qarash</div>}
        <div className="walk-keys">
          <span>
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd> yurish
          </span>
          <span>
            <kbd>Shift</kbd> yugurish
          </span>
          <span>
            <kbd>Q</kbd>
            <kbd>E</kbd> past / yuqori
          </span>
          <span>
            <kbd>g‘ildirak</kbd> tezlik ×{speed.toFixed(1)}
          </span>
          <span>
            <kbd>Esc</kbd> {locked ? 'kursorni bo‘shatish' : 'chiqish'}
          </span>
        </div>
      </div>
    </>
  );
}
