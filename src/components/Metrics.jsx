import React from 'react';

export default function Metrics({ pct, streak, hrs }) {
  return (
    <div className="top-row">
      {/* Roadmap completion metric */}
      <div className="metric" title="Grimoire Mastery shows overall Roadmap completion">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="num">{pct}%</div>
            <div className="label">📜 Grimoire Mastery</div>
          </div>
          <span className="metric-icon" aria-hidden="true">🪄</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }}></div>
        </div>
      </div>
      
      {/* Day streak metric */}
      <div className="metric" title="Phoenix Streak shows consecutive days active">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="num">{streak}</div>
            <div className="label">🔥 Phoenix Streak</div>
          </div>
          <span className="metric-icon" aria-hidden="true">🦅</span>
        </div>
      </div>
      
      {/* Hourglass time metric */}
      <div className="metric" title="Time-Turner Hours shows total study duration across all days">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="num">{hrs}h</div>
            <div className="label">⏳ Time-Turner Hours</div>
          </div>
          <span className="metric-icon" aria-hidden="true">⌛</span>
        </div>
      </div>
    </div>
  );
}
