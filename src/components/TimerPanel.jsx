import React, { useState, useEffect, useRef } from 'react';

const pad = (n) => (n < 10 ? '0' + n : '' + n);

function formatHMS(totalSec) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function formatHours(mins) {
  return (mins / 60).toFixed(1);
}

// ─── Golden Snitch active indicator ──────────────────────────────────────────
function GoldenSnitch() {
  return (
    <div className="golden-snitch-indicator" title="Your focus is active! The Golden Snitch hovers.">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="snitch-svg">
        {/* Left wing flutter */}
        <path d="M8 12C4 9 1 5 4 3C6 2 9 6 8 12Z" fill="url(#snitch-wing)" className="snitch-wing-left" />
        {/* Right wing flutter */}
        <path d="M16 12C20 9 23 5 20 3C18 2 15 6 16 12Z" fill="url(#snitch-wing)" className="snitch-wing-right" />
        {/* Snitch body */}
        <circle cx="12" cy="12" r="3.5" fill="url(#snitch-gold)" stroke="#d4a017" strokeWidth="0.8" />
        <defs>
          <radialGradient id="snitch-gold" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fff2a3" />
            <stop offset="60%" stopColor="#f0c040" />
            <stop offset="100%" stopColor="#b08000" />
          </radialGradient>
          <linearGradient id="snitch-wing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#f0c040" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#d4a017" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export default function TimerPanel({
  timerState,
  todayMin,
  streak,
  totalMin,
  onStart,
  onPause,
  onAddMinutes,
  onReset,
  onHourComplete,
}) {
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const prevHourRef = useRef(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    let interval = null;

    const updateTime = () => {
      const baseSeconds = Math.round(todayMin * 60);
      let activeSeconds = 0;
      if (timerState.running && timerState.startedAt) {
        activeSeconds = Math.max(0, Math.floor((Date.now() - timerState.startedAt) / 1000));
      }
      setSecondsElapsed(baseSeconds + activeSeconds);
    };

    updateTime();
    if (timerState.running) {
      interval = setInterval(updateTime, 1000);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [timerState, todayMin]);

  // Detect hour complete boundary
  const currentHour = Math.floor(secondsElapsed / 3600);
  useEffect(() => {
    if (prevHourRef.current === null) {
      prevHourRef.current = currentHour;
      return;
    }
    if (currentHour > prevHourRef.current && currentHour > 0) {
      onHourComplete?.(currentHour);
    }
    prevHourRef.current = currentHour;
  }, [currentHour, onHourComplete]);

  useEffect(() => {
    if (confirmReset) {
      const timer = setTimeout(() => {
        setConfirmReset(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [confirmReset]);

  const handlePause = () => {
    if (timerState.running && timerState.startedAt) {
      const elapsedSec = Math.floor((Date.now() - timerState.startedAt) / 1000);
      onPause(elapsedSec);
    }
  };

  const handleResetClick = () => {
    if (confirmReset) {
      onReset?.();
      setConfirmReset(false);
    } else {
      setConfirmReset(true);
    }
  };

  return (
    <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Golden Snitch floats and flutters when study session is active */}
      {timerState.running && <GoldenSnitch />}

      <div className="rm-content-header" style={{ marginBottom: '24px' }}>
        <h2>⏱️ Tempus Study Hourglass</h2>
        <p className="rm-content-subtitle">Accrue focus time to charge your grimoire</p>
      </div>

      <div className="timer-container">
        <div className={`timer-display ${timerState.running ? 'running' : ''}`} id="timer-display">
          {formatHMS(secondsElapsed)}
        </div>

        <div className="timer-controls">
          {timerState.running ? (
            <button className="primary" onClick={handlePause} id="pause-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" />
                <rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" />
              </svg>
              Nox — Pause
            </button>
          ) : (
            <button className="primary" onClick={onStart} id="start-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="5 3 19 12 5 21 5 3" fill="currentColor" />
              </svg>
              Lumos — Start focus
            </button>
          )}
        </div>

        <div className="quick-add">
          <button className="ghost" onClick={() => onAddMinutes(15)}>+15 min</button>
          <button className="ghost" onClick={() => onAddMinutes(30)}>+30 min</button>
          <button className="ghost" onClick={() => onAddMinutes(60)}>+1 hr</button>
        </div>

        <div className="stat-row">
          <div className="stat-box">
            <div className="num">{formatHours(todayMin)}h</div>
            <div className="label">today</div>
          </div>
          <div className="stat-box">
            <div className="num">{streak}</div>
            <div className="label">day streak</div>
          </div>
          <div className="stat-box">
            <div className="num">{formatHours(totalMin)}h</div>
            <div className="label">all time</div>
          </div>
        </div>

        {/* Reset button */}
        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: '8px' }}>
          <button 
            className="timer-reset-btn" 
            onClick={handleResetClick} 
            id="reset-timer-btn"
            style={{
              borderColor: confirmReset ? '#ef4444' : '',
              color: confirmReset ? '#fca5a5' : '',
              background: confirmReset ? 'rgba(239, 68, 68, 0.1)' : ''
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
            </svg>
            {confirmReset ? 'Cast Obliviate (Confirm?)' : 'Obliviate — Reset today'}
          </button>
          {confirmReset && (
            <button 
              className="ghost" 
              onClick={() => setConfirmReset(false)}
              style={{ padding: '6px 12px', fontSize: '11px', borderRadius: '8px' }}
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
