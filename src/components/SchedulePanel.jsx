import React, { useState, useEffect, useRef } from 'react';

const pad = (n) => (n < 10 ? '0' + n : '' + n);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const HOUR_HEIGHT = 72;
const START_HOUR  = 0;   // midnight
const END_HOUR    = 23;  // 11 PM
const HOURS       = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => i + START_HOUR);

const EVENT_TYPES = {
  deepwork: { label: 'Deep Work', emoji: '🎯', grad: 'linear-gradient(135deg,rgba(76,29,149,0.45),rgba(124,58,237,0.2))',  border: '#a78bfa', dot: '#c4b5fd' },
  study:    { label: 'Study',     emoji: '📚', grad: 'linear-gradient(135deg,rgba(6,78,59,0.45),rgba(5,150,105,0.2))',     border: '#34d399', dot: '#6ee7b7' },
  break:    { label: 'Break',     emoji: '🌿', grad: 'linear-gradient(135deg,rgba(19,78,74,0.45),rgba(13,148,136,0.2))',   border: '#5eead4', dot: '#99f6e4' },
  exercise: { label: 'Exercise',  emoji: '💪', grad: 'linear-gradient(135deg,rgba(124,29,19,0.45),rgba(220,38,38,0.2))',   border: '#fca5a5', dot: '#fecaca' },
  meeting:  { label: 'Meeting',   emoji: '🤝', grad: 'linear-gradient(135deg,rgba(30,58,95,0.45),rgba(37,99,235,0.2))',    border: '#93c5fd', dot: '#bfdbfe' },
  personal: { label: 'Personal',  emoji: '✨', grad: 'linear-gradient(135deg,rgba(74,4,78,0.45),rgba(162,28,175,0.2))',    border: '#f0abfc', dot: '#f5d0fe' },
};

const QUOTES = [
  'The secret of getting ahead is getting started.',
  'Small steps every day lead to big results.',
  'Focus is the art of knowing what to ignore.',
  'Great things are done by a series of small things brought together.',
  'Discipline is choosing between what you want now and what you want most.',
  'Plan your work, then work your plan.',
  'Consistency is the hallmark of the unbeatable.',
  'You don\'t have to be great to start, but you have to start to be great.',
  'Success is the sum of small efforts repeated day in and day out.',
  'The only way to do great work is to love what you do.',
];

const getDailyQuote = () => {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  return QUOTES[dayOfYear % QUOTES.length];
};

function formatHour(h) {
  if (h === 0) return '12 AM';
  if (h < 12) return `${h} AM`;
  if (h === 12) return '12 PM';
  return `${h - 12} PM`;
}

function formatTime(hour, minute) {
  const ampm = hour < 12 ? 'AM' : 'PM';
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${pad(minute)} ${ampm}`;
}

function getAuraClass() {
  const h = new Date().getHours();
  if (h >= 5  && h < 12) return 'aura-morning';
  if (h >= 12 && h < 17) return 'aura-afternoon';
  if (h >= 17 && h < 21) return 'aura-evening';
  return 'aura-night';
}

function eventDurationMins(ev) {
  return (ev.endHour * 60 + ev.endMinute) - (ev.startHour * 60 + ev.startMinute);
}

// ─── Animated SVG Progress Ring ───────────────────────────────────────────────
function ProgressRing({ pct }) {
  const size = 96, stroke = 8;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(pct, 100) / 100);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <defs>
        <linearGradient id="rg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#52b788" />
          <stop offset="100%" stopColor="#b7e4c7" />
        </linearGradient>
      </defs>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
      <circle
        cx={size/2} cy={size/2} r={r} fill="none"
        stroke={pct > 0 ? 'url(#rg)' : 'rgba(255,255,255,0.07)'}
        strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.4,0,0.2,1)' }}
      />
    </svg>
  );
}

// ─── 7-Day Week Strip ─────────────────────────────────────────────────────────
function WeekStrip({ viewDate, events, onChange }) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const center   = new Date(viewDate + 'T00:00:00');
  const days     = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(center);
    d.setDate(d.getDate() + (i - 3));
    return d.toISOString().slice(0, 10);
  });
  const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <div className="week-strip">
      {days.map(dateStr => {
        const d = new Date(dateStr + 'T00:00:00');
        const hasEvents = (events[dateStr] || []).length > 0;
        const isToday   = dateStr === todayStr;
        const isSelected = dateStr === viewDate;
        return (
          <button
            key={dateStr}
            className={`week-day-btn${isSelected ? ' selected' : ''}${isToday ? ' today' : ''}`}
            onClick={() => onChange(dateStr)}
          >
            <span className="wday-dow">{DOW[d.getDay()]}</span>
            <span className="wday-num">{d.getDate()}</span>
            {hasEvents && <span className="wday-dot" />}
          </button>
        );
      })}
    </div>
  );
}

// ─── Add Event Modal ──────────────────────────────────────────────────────────
function AddEventModal({ prefillHour, prefillMinute, onSave, onClose }) {
  const [title,     setTitle]     = useState('');
  const [startHour, setStartHour] = useState(prefillHour ?? 9);
  const [startMin,  setStartMin]  = useState(prefillMinute ?? 0);
  const [endHour,   setEndHour]   = useState(prefillHour != null ? Math.min(prefillHour + 1, 23) : 10);
  const [endMin,    setEndMin]    = useState(prefillMinute ?? 0);
  const [type,      setType]      = useState('study');
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (endHour * 60 + endMin <= startHour * 60 + startMin) return;
    onSave({ id: uid(), title: title.trim(), startHour, startMinute: startMin, endHour, endMinute: endMin, type, done: false });
  };

  const timeOpts = [];
  for (let h = 0; h < 24; h++) for (const m of [0, 30]) timeOpts.push({ h, m });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Plan an Event</span>
          <button className="icon-btn" onClick={onClose}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <input ref={inputRef} type="text" placeholder="What are you planning?" value={title} onChange={e => setTitle(e.target.value)} required />

          {/* Type selector grid */}
          <div className="event-type-grid">
            {Object.entries(EVENT_TYPES).map(([key, cfg]) => (
              <button
                key={key} type="button"
                className={`event-type-card${type === key ? ' active' : ''}`}
                style={{ '--tc': cfg.border }}
                onClick={() => setType(key)}
              >
                <span className="etc-emoji">{cfg.emoji}</span>
                <span className="etc-label">{cfg.label}</span>
              </button>
            ))}
          </div>

          {/* Time pickers */}
          <div className="modal-time-row">
            <div className="modal-time-field">
              <label>From</label>
              <select value={`${startHour}:${startMin}`} onChange={e => { const [h,m] = e.target.value.split(':').map(Number); setStartHour(h); setStartMin(m); }}>
                {timeOpts.map(o => <option key={`s${o.h}:${o.m}`} value={`${o.h}:${o.m}`}>{formatTime(o.h, o.m)}</option>)}
              </select>
            </div>
            <div className="modal-time-arrow">→</div>
            <div className="modal-time-field">
              <label>To</label>
              <select value={`${endHour}:${endMin}`} onChange={e => { const [h,m] = e.target.value.split(':').map(Number); setEndHour(h); setEndMin(m); }}>
                {timeOpts.map(o => <option key={`e${o.h}:${o.m}`} value={`${o.h}:${o.m}`}>{formatTime(o.h, o.m)}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" className="primary" style={{ justifyContent: 'center' }}>
            Add to Planner
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Timeline Event Card ──────────────────────────────────────────────────────
function EventCard({ event, nowMin, isToday, onToggle, onDelete }) {
  const cfg    = EVENT_TYPES[event.type] || EVENT_TYPES.study;
  const top    = (event.startHour * 60 + event.startMinute) / 60 * HOUR_HEIGHT;
  const height = Math.max((eventDurationMins(event) / 60) * HOUR_HEIGHT, 30);
  const short  = height < 50;

  const isPast = isToday && (event.endHour * 60 + event.endMinute <= nowMin);
  const isOverdue = !event.done && isPast;

  return (
    <div
      className={`planner-event${event.done ? ' done' : ''}${isOverdue ? ' overdue' : ''}${short ? ' short' : ''}`}
      style={{ top, height, background: cfg.grad, borderLeft: `3px solid ${isOverdue ? '#ef4444' : cfg.border}` }}
    >
      <div className="pe-inner">
        <button
          className={`pe-check${event.done ? ' checked' : ''}`}
          style={{ '--pe-color': isOverdue ? '#ef4444' : cfg.border }}
          onClick={() => onToggle(event.id, !event.done)}
        >
          {event.done && (
            <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
              <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>
        <div className="pe-body">
          <div className="pe-title">
            <span className="pe-emoji">{cfg.emoji}</span>
            {event.title}
            {isOverdue && <span className="overdue-badge">⚠️ Pending</span>}
          </div>
          {!short && (
            <div className="pe-time">
              {formatTime(event.startHour, event.startMinute)} – {formatTime(event.endHour, event.endMinute)}
              &nbsp;·&nbsp;{Math.round(eventDurationMins(event))} min
            </div>
          )}
        </div>
        <button className="icon-btn pe-delete" onClick={() => onDelete(event.id)}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

// ─── Day Summary Card (Left panel) ───────────────────────────────────────────
function DaySummaryCard({ dayEvents, viewDate, intention, onSetIntention }) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const isToday  = viewDate === todayStr;

  const done  = dayEvents.filter(e => e.done).length;
  const total = dayEvents.length;
  const pct   = total ? Math.round(done / total * 100) : 0;
  const totalHours = +(dayEvents.reduce((s, e) => s + eventDurationMins(e), 0) / 60).toFixed(1);

  // Current, past unchecked (pending), & next event logic
  const now    = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const sorted = [...dayEvents].sort((a, b) => (a.startHour * 60 + a.startMinute) - (b.startHour * 60 + b.startMinute));

  const currentEv = isToday
    ? sorted.find(e => !e.done && e.startHour * 60 + e.startMinute <= nowMin && e.endHour * 60 + e.endMinute > nowMin)
    : null;
  const pendingEv = isToday
    ? sorted.find(e => !e.done && e.endHour * 60 + e.endMinute <= nowMin)
    : null;
  const nextEv = isToday
    ? sorted.find(e => !e.done && e.startHour * 60 + e.startMinute > nowMin)
    : sorted[0] || null;

  const auraClass = isToday ? getAuraClass() : 'aura-night';

  return (
    <div className={`summary-card ${auraClass}`}>
      {/* Progress ring */}
      <div className="summary-ring-area">
        <div className="ring-wrapper">
          <ProgressRing pct={pct} />
          <div className="ring-label">
            <div className="ring-pct">{pct}%</div>
            <div className="ring-done">{done}/{total}</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="summary-stats">
        <div className="sstat"><div className="sstat-num">{total}</div><div className="sstat-label">Events</div></div>
        <div className="sstat-div" />
        <div className="sstat"><div className="sstat-num">{totalHours}h</div><div className="sstat-label">Planned</div></div>
        <div className="sstat-div" />
        <div className="sstat"><div className="sstat-num">{done}</div><div className="sstat-label">Done</div></div>
      </div>

      {/* Current / Next / Pending spotlight */}
      {currentEv ? (
        <div className="nextup-card active-now">
          <div className="nextup-pill">▶ Happening Now</div>
          <div className="nextup-title">
            {(EVENT_TYPES[currentEv.type] || EVENT_TYPES.study).emoji}&nbsp;{currentEv.title}
          </div>
          <div className="nextup-time">
            {formatTime(currentEv.startHour, currentEv.startMinute)} – {formatTime(currentEv.endHour, currentEv.endMinute)}
          </div>
        </div>
      ) : pendingEv ? (
        <div className="nextup-card active-now" style={{ borderColor: 'rgba(239, 68, 68, 0.45)', background: 'rgba(239, 68, 68, 0.08)' }}>
          <div className="nextup-pill" style={{ color: '#ef4444' }}>⚠️ Pending Spell</div>
          <div className="nextup-title" style={{ color: '#fca5a5' }}>
            {(EVENT_TYPES[pendingEv.type] || EVENT_TYPES.study).emoji}&nbsp;{pendingEv.title}
          </div>
          <div className="nextup-time" style={{ color: '#fca5a5', fontSize: '10px' }}>
            Completed this? Mark it done on timeline!
          </div>
        </div>
      ) : nextEv ? (
        <div className="nextup-card">
          <div className="nextup-pill">Next Up</div>
          <div className="nextup-title">
            {(EVENT_TYPES[nextEv.type] || EVENT_TYPES.study).emoji}&nbsp;{nextEv.title}
          </div>
          <div className="nextup-time">
            {formatTime(nextEv.startHour, nextEv.startMinute)} – {formatTime(nextEv.endHour, nextEv.endMinute)}
          </div>
        </div>
      ) : total > 0 && done === total ? (
        <div className="nextup-card all-clear">
          <div className="nextup-pill">✨ All clear</div>
          <div className="nextup-title" style={{ fontSize: 13 }}>You crushed today's plan!</div>
        </div>
      ) : total > 0 ? (
        <div className="nextup-card active-now" style={{ borderColor: 'rgba(239, 68, 68, 0.45)', background: 'rgba(239, 68, 68, 0.08)' }}>
          <div className="nextup-pill" style={{ color: '#ef4444' }}>⚠️ Unfinished Day</div>
          <div className="nextup-title" style={{ fontSize: 12.5, color: '#fca5a5' }}>
            Mark past spells complete to finish day!
          </div>
        </div>
      ) : (
        <div className="nextup-card empty-day">
          <div className="nextup-pill">Empty</div>
          <div className="nextup-title" style={{ fontSize: 12.5, color: 'var(--ink-faint)' }}>
            Tap the timeline to start planning
          </div>
        </div>
      )}

      {/* Day intention */}
      <div className="intention-area">
        <div className="intention-label">Today's intention</div>
        <textarea
          className="intention-input"
          placeholder="Set a focus intention for this day…"
          value={intention || ''}
          onChange={e => onSetIntention(viewDate, e.target.value)}
          rows={2}
        />
      </div>

      {/* Daily quote */}
      <div className="summary-quote">"{getDailyQuote()}"</div>
    </div>
  );
}

// ─── Main Schedule Panel ──────────────────────────────────────────────────────
export default function SchedulePanel({ events, intentions, onAddEvent, onToggleEvent, onDeleteEvent, onSetIntention }) {
  const [viewDate, setViewDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [modal,    setModal]    = useState(null);
  const [nowTop,   setNowTop]   = useState(0);
  const timelineRef = useRef(null);

  const todayStr = new Date().toISOString().slice(0, 10);
  const isToday  = viewDate === todayStr;
  const now      = new Date();
  const nowMin   = now.getHours() * 60 + now.getMinutes();

  const dayEvents = [...(events[viewDate] || [])].sort(
    (a, b) => (a.startHour * 60 + a.startMinute) - (b.startHour * 60 + b.startMinute)
  );

  // Update now-line every minute
  useEffect(() => {
    const tick = () => {
      const n = new Date();
      setNowTop((n.getHours() + n.getMinutes() / 60) * HOUR_HEIGHT);
    };
    tick();
    const iv = setInterval(tick, 60_000);
    return () => clearInterval(iv);
  }, []);

  // Scroll to current time on view date change
  useEffect(() => {
    if (!timelineRef.current) return;
    timelineRef.current.scrollTop = isToday ? Math.max(0, nowTop - 100) : 0;
  }, [viewDate]);

  const handleTimelineClick = (e) => {
    if (e.target.closest('.planner-event')) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top + timelineRef.current.scrollTop;
    const hourFloat = y / HOUR_HEIGHT;                        // fractional hour from midnight
    const hour   = Math.min(Math.floor(hourFloat), 22);      // capped at 10 PM so end fits
    const frac   = hourFloat % 1;
    const minute = frac < 0.33 ? 0 : frac < 0.66 ? 30 : 0;
    setModal({ hour: minute === 0 && frac >= 0.66 ? Math.min(hour + 1, 22) : hour, minute });
  };

  const showNowLine = isToday && now.getHours() >= START_HOUR && now.getHours() <= END_HOUR;

  return (
    <div className="planner-wrap">
      {/* ── Week strip + Add button ── */}
      <div className="planner-topbar">
        <WeekStrip viewDate={viewDate} events={events} onChange={setViewDate} />
        <button className="primary planner-add-btn" onClick={() => setModal({ hour: 9, minute: 0 })}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Event
        </button>
      </div>

      {/* ── Split layout ── */}
      <div className="planner-layout">
        {/* Left: summary */}
        <DaySummaryCard
          dayEvents={dayEvents}
          viewDate={viewDate}
          intention={intentions?.[viewDate] || ''}
          onSetIntention={onSetIntention}
        />

        {/* Right: timeline */}
        <div className="planner-timeline-wrap">
          <div className="planner-timeline" ref={timelineRef} onClick={handleTimelineClick}>
            {/* Hour rows */}
            {HOURS.map(h => (
              <div key={h} className="planner-hour-row" style={{ top: h * HOUR_HEIGHT }}>
                <div className="planner-hour-label">{formatHour(h)}</div>
                <div className="planner-hour-line" />
              </div>
            ))}

            {/* Events */}
            <div className="planner-events-col">
              {dayEvents.map(ev => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  nowMin={nowMin}
                  isToday={isToday}
                  onToggle={(id, done) => onToggleEvent(viewDate, id, done)}
                  onDelete={(id) => onDeleteEvent(viewDate, id)}
                />
              ))}

              {/* Now indicator */}
              {showNowLine && (
                <div className="planner-now-line" style={{ top: nowTop }}>
                  <div className="planner-now-dot" />
                  <div className="planner-now-track" />
                  <span className="planner-now-label">{formatTime(now.getHours(), Math.floor(now.getMinutes() / 15) * 15)}</span>
                </div>
              )}

              {/* Empty */}
              {dayEvents.length === 0 && (
                <div className="planner-empty">
                  <div className="planner-empty-icon">🗓️</div>
                  <div className="planner-empty-text">
                    Click anywhere on the timeline<br />to plan your day
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <AddEventModal
          prefillHour={modal.hour}
          prefillMinute={modal.minute}
          onSave={ev => { onAddEvent(viewDate, ev); setModal(null); }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
