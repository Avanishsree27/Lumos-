import React, { useEffect, useState } from 'react';

const HP_MESSAGES = [
  { spell: 'Expecto Patronum!',     sub: 'Your Patronus drives away the darkness — 1 hour of brilliance!' },
  { spell: 'Lumos Maxima!',         sub: 'You illuminate the halls of knowledge. Keep shining!' },
  { spell: 'Felix Felicis!',        sub: 'Liquid luck flows through your veins — fortune favors the focused!' },
  { spell: 'Accio Mastery!',        sub: 'Another chapter inscribed in the Book of Spells!' },
  { spell: 'Wingardium Leviosa!',   sub: 'Your dedication soars higher with every hour!' },
  { spell: 'Alohomora!',            sub: 'Another door of wisdom swings wide open!' },
  { spell: 'Nox Illuminata!',       sub: 'Even the darkest dungeon cannot dim your focus!' },
  { spell: 'Riddikulus!',           sub: 'Procrastination? You\'ve made it look ridiculous!' },
];

// 32 sparkle particles with pseudo-random spread
const SPARKS = Array.from({ length: 32 }, (_, i) => {
  const col = i % 3 === 0 ? '#f0c040' : i % 3 === 1 ? '#fff8dc' : '#d4a017';
  return {
    id: i,
    left: `${4 + (i * 3.1 + (i % 7) * 5.3) % 90}%`,
    delay: `${((i * 0.14) % 1.4).toFixed(2)}s`,
    size: `${5 + (i % 6) * 2.5}px`,
    dur: `${(1.4 + (i % 5) * 0.35).toFixed(2)}s`,
    color: col,
  };
});

export default function HourCelebration({ hour, onDismiss }) {
  const [fading, setFading] = useState(false);
  const msg = HP_MESSAGES[(hour - 1) % HP_MESSAGES.length];

  useEffect(() => {
    const t = setTimeout(() => {
      setFading(true);
      setTimeout(onDismiss, 500);
    }, 4200);
    return () => clearTimeout(t);
  }, []);

  const dismiss = () => {
    setFading(true);
    setTimeout(onDismiss, 500);
  };

  return (
    <div className={`celeb-overlay ${fading ? 'celeb-out' : 'celeb-in'}`} onClick={dismiss}>
      <div className="celeb-card" onClick={e => e.stopPropagation()}>

        {/* Rising sparkle particles */}
        <div className="celeb-sparks" aria-hidden="true">
          {SPARKS.map(s => (
            <span
              key={s.id}
              className="celeb-spark"
              style={{
                left: s.left,
                width: s.size,
                height: s.size,
                background: s.color,
                boxShadow: `0 0 6px ${s.color}`,
                animationDelay: s.delay,
                animationDuration: s.dur,
              }}
            />
          ))}
        </div>

        {/* Lightning bolt */}
        <div className="celeb-lightning" aria-hidden="true">⚡</div>

        {/* Hour badge */}
        <div className="celeb-hour-badge">
          {hour} Hour{hour !== 1 ? 's' : ''} of Study Complete
        </div>

        {/* Spell */}
        <h2 className="celeb-spell">{msg.spell}</h2>
        <p className="celeb-sub">{msg.sub}</p>

        {/* Auto-dismiss drain bar */}
        <div className="celeb-drain-track">
          <div className="celeb-drain-fill" />
        </div>
        <p className="celeb-dismiss-hint">Tap to continue your studies</p>
      </div>
    </div>
  );
}
