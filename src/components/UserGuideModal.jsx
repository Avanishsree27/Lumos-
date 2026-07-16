import React, { useState } from 'react';

const GUIDE_PAGES = [
  {
    title: '🔑 How Your Data is Saved',
    emoji: '🧙‍♂️',
    content: (
      <>
        <p><strong>Lumos</strong> saves all your progress automatically in your browser's local cache. No accounts, emails, or passwords required!</p>
        <div className="guide-box">
          <p><strong>🔄 How to log back in:</strong></p>
          <p style={{ marginTop: 4 }}>
            As long as you use the same computer and browser, Lumos will remember you. If you change devices or clear cache, just type the <strong>exact same wizard name</strong> during onboarding, and your entire progress scroll will load!
          </p>
        </div>
        <div className="guide-box" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'var(--line)' }}>
          <p><strong>✏️ Renaming your profile:</strong></p>
          <p style={{ marginTop: 4 }}>
            Hover over your name in the top-right corner and click the <strong>pencil ✏️ icon</strong>. Enter a new name, and all your logs, roadmaps, and calendar spells will migrate to the new name automatically.
          </p>
        </div>
      </>
    )
  },
  {
    title: '🗺 Planner — Daily Schedule',
    emoji: '🗺️',
    content: (
      <>
        <p>Schedule your day from 12:00 AM (midnight) to 11:55 PM:</p>
        <ul>
          <li><strong>🪄 Click-to-Plan:</strong> Click any hour slot on the timeline to schedule a new task.</li>
          <li><strong>🎨 Color-Shifting Auras:</strong> The summary card changes color based on the current hour:
            <ul style={{ margin: '4px 0 0 12px' }}>
              <li>🌅 Gryffindor Red/Gold (Morning)</li>
              <li>🌌 Ravenclaw Blue (Afternoon)</li>
              <li>🌲 Slytherin Emerald Green (Evening)</li>
              <li>🦉 Forbidden Forest Charcoal (Night)</li>
            </ul>
          </li>
          <li><strong>⚠️ Past Unchecked Spells:</strong> If the timeline crosses an event you haven't checked off, it will NOT auto-complete. It turns red on the timeline with a <code>⚠️ Pending</code> badge, reminding you to check it off or reschedule!</li>
        </ul>
      </>
    )
  },
  {
    title: '⏱ Tempus — Study Hours & Milestones',
    emoji: '⌛',
    content: (
      <>
        <p>Use the focus hourglass to track study duration:</p>
        <ul>
          <li><strong>🪄 Lumos & Nox:</strong> Click <strong>Lumos — Start</strong> to study. Click <strong>Nox — Pause</strong> to save your logged focus minutes.</li>
          <li><strong>✨ Golden Snitch:</strong> When active, a fluttering Golden Snitch hovers in the corner, and the timer display pulses golden.</li>
          <li><strong>🧹 Resetting (Obliviate):</strong> Click once to reveal <em>"Cast Obliviate (Confirm?)"</em> and tap again to reset. If you don't tap again within 3 seconds, it cancels safely.</li>
          <li><strong>🎓 Hour Spell Celebrations:</strong> Crossing every 60-minute milestone triggers a full-screen magical spell celebration (e.g., <em>Expecto Patronum!</em>).</li>
        </ul>
      </>
    )
  },
  {
    title: '📜 Alohomora (Roadmaps) & Revelio (Calendar)',
    emoji: '📜',
    content: (
      <>
        <p>Divide your syllabus or study goals into separate tracks:</p>
        <ul>
          <li><strong>📁 Folder Directories (Alohomora):</strong> In the Roadmap tab, create separate folders (e.g., "Web Dev", "Syllabus") to isolate your tracks.</li>
          <li><strong>📖 Chapters:</strong> Click <em>"Open a new chapter"</em> in the folder to add phases. New phases and spells map downwards automatically.</li>
          <li><strong>📅 Revelio Calendar:</strong> Click any day on the monthly grid to schedule specific exam targets, syllabus deadlines, or tasks.</li>
        </ul>
      </>
    )
  }
];

export default function UserGuideModal({ onClose }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const page = GUIDE_PAGES[activeIdx];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card guide-modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
        <div className="modal-header">
          <span className="modal-title" style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.04em' }}>
            📖 The Daily Prophet — Wizard Guide
          </span>
          <button className="icon-btn" onClick={onClose}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Page navigation tabs */}
        <div className="guide-tabs">
          {GUIDE_PAGES.map((p, idx) => (
            <button
              key={idx}
              className={`guide-tab-btn ${activeIdx === idx ? 'active' : ''}`}
              onClick={() => setActiveIdx(idx)}
              title={p.title}
            >
              {p.emoji}
            </button>
          ))}
        </div>

        {/* Page Content */}
        <div className="guide-content-body">
          <h3 className="guide-content-title">{page.title}</h3>
          <div className="guide-content-text">
            {page.content}
          </div>
        </div>

        <div className="modal-footer" style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="guide-page-number">Scroll {activeIdx + 1} of {GUIDE_PAGES.length}</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            {activeIdx > 0 && (
              <button className="ghost btn-xs" onClick={() => setActiveIdx(prev => prev - 1)}>
                &lsaquo; Back
              </button>
            )}
            {activeIdx < GUIDE_PAGES.length - 1 ? (
              <button className="primary btn-xs" onClick={() => setActiveIdx(prev => prev + 1)}>
                Next &rsaquo;
              </button>
            ) : (
              <button className="primary btn-xs" onClick={onClose}>
                Mischief Managed
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
