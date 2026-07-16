import React, { useState, useEffect } from 'react';
import { getStorageItem, setStorageItem } from './storage';
import Metrics from './components/Metrics';
import TimerPanel from './components/TimerPanel';
import CalendarPanel from './components/CalendarPanel';
import RoadmapPanel from './components/RoadmapPanel';
import SchedulePanel from './components/SchedulePanel';
import HourCelebration from './components/HourCelebration';
import UserGuideModal from './components/UserGuideModal';

const todayStr = () => new Date().toISOString().slice(0, 10);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function Onboarding({ onSetUsername }) {
  const [nameInput, setNameInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (trimmed) onSetUsername(trimmed);
  };

  return (
    <div className="onboard-container">
      <div className="onboard-card">
        <div className="logo-container">
          <div className="logo-lumos">Lumos</div>
        </div>
        <p className="onboard-sub">
          ⚡ Your personal grimoire of study, goals, and daily spells. Enter your wizard name to open your scroll — returning users will find all their progress exactly as they left it.
        </p>
        <form onSubmit={handleSubmit} className="onboard-form">
          <input
            type="text"
            placeholder="Enter your wizard name…"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            required
            autoFocus
          />
          <button type="submit" className="primary" style={{ justifyContent: 'center' }}>
            🪄 Open the Marauder's Map
          </button>
        </form>
        <p style={{ fontSize: 11, color: 'var(--ink-faint)', textAlign: 'center', marginTop: 14, fontStyle: 'italic' }}>
          Your progress is stored under your name — no account needed.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [username, setUsername] = useState(null);
  const [loading, setLoading] = useState(true);
  const [celebrationHour, setCelebrationHour] = useState(0);
  const [editingName, setEditingName] = useState(false);
  const [nameInputVal, setNameInputVal] = useState('');
  const [showGuide, setShowGuide] = useState(false);

  // User Dashboard States
  const [roadmaps, setRoadmaps] = useState([{ id: 'default', name: 'Main Roadmap', emoji: '📜' }]);
  const [activeRoadmapId, setActiveRoadmapId] = useState('default');
  const [phases, setPhases] = useState([]);
  const [roadmapTasks, setRoadmapTasks] = useState([]);
  const [calendarTasks, setCalendarTasks] = useState([]);
  const [scheduleEvents, setScheduleEvents] = useState({});
  const [scheduleIntentions, setScheduleIntentions] = useState({});
  const [studyLog, setStudyLog] = useState({});
  const [timerState, setTimerState] = useState({ running: false, startedAt: null });
  const [activeTab, setActiveTab] = useState('timer');
  const [selectedDate, setSelectedDate] = useState(todayStr());

  // Check for active session on load
  useEffect(() => {
    async function checkSession() {
      try {
        const savedUsername = await getStorageItem('lumos-username', null);
        if (savedUsername) {
          setUsername(savedUsername);
          await loadUserData(savedUsername);
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed checking saved session:', err);
        setLoading(false);
      }
    }
    checkSession();
  }, []);

  // Loads state dynamically scoped by username
  const loadUserData = async (user) => {
    setLoading(true);
    try {
      const storedRoadmaps = await getStorageItem(`lumos-${user}-roadmaps`, [{ id: 'default', name: 'Main Roadmap', emoji: '📜' }]);
      const storedActiveId = await getStorageItem(`lumos-${user}-active-roadmap-id`, 'default');
      const storedPhases = await getStorageItem(`lumos-${user}-phases`, []);
      const storedRoadmap = await getStorageItem(`lumos-${user}-roadmap-tasks`, []);
      const storedCalendar = await getStorageItem(`lumos-${user}-calendar-tasks`, []);
      const storedSchedule = await getStorageItem(`lumos-${user}-schedule-events`, {});
      const storedIntentions = await getStorageItem(`lumos-${user}-schedule-intentions`, {});
      const storedLog = await getStorageItem(`lumos-${user}-study-log`, {});
      const storedTimer = await getStorageItem(`lumos-${user}-timer-state`, { running: false, startedAt: null });

      setRoadmaps(storedRoadmaps);
      setActiveRoadmapId(storedActiveId);
      // Migrate legacy phases to default roadmap if they have no roadmapId
      const cleanPhases = storedPhases.map(p => p.roadmapId ? p : { ...p, roadmapId: 'default' });
      setPhases(cleanPhases);
      setRoadmapTasks(storedRoadmap);
      setCalendarTasks(storedCalendar);
      setScheduleEvents(storedSchedule);
      setScheduleIntentions(storedIntentions);
      setStudyLog(storedLog);
      setTimerState(storedTimer);
      setSelectedDate(todayStr());
    } catch (err) {
      console.error(`Failed to load data for user "${user}":`, err);
    } finally {
      setLoading(false);
    }
  };

  // Sign in a user
  const handleSetUsername = async (user) => {
    setUsername(user);
    await setStorageItem('lumos-username', user);
    await loadUserData(user);
  };

  // Rename wizard — migrates all storage to new key
  const handleRenameUser = async (newName) => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === username) { setEditingName(false); return; }
    const KEYS = [
      'roadmaps', 'active-roadmap-id',
      'phases', 'roadmap-tasks', 'calendar-tasks',
      'schedule-events', 'schedule-intentions',
      'study-log', 'timer-state', 'personal-todos',
    ];
    // Copy all data to new name key
    for (const key of KEYS) {
      const data = await getStorageItem(`lumos-${username}-${key}`, null);
      if (data !== null) await setStorageItem(`lumos-${trimmed}-${key}`, data);
    }
    // Update session
    setUsername(trimmed);
    await setStorageItem('lumos-username', trimmed);
    setEditingName(false);
  };

  // Streak calculation helper
  const computeStreak = () => {
    const set = new Set(Object.keys(studyLog).filter(d => studyLog[d] > 0));
    let streak = 0;
    let d = new Date();
    const today = todayStr();

    if (!set.has(today)) {
      d.setDate(d.getDate() - 1);
    }

    let loopDate = d.toISOString().slice(0, 10);
    while (set.has(loopDate)) {
      streak++;
      d.setDate(d.getDate() - 1);
      loopDate = d.toISOString().slice(0, 10);
    }
    return streak;
  };

  const totalMinutes = () => {
    return Object.values(studyLog).reduce((acc, curr) => acc + curr, 0);
  };

  const totalRoadmapTasks = roadmapTasks.length;
  const doneRoadmapTasks = roadmapTasks.filter(t => t.done).length;
  const completionPercentage = totalRoadmapTasks ? Math.round((doneRoadmapTasks / totalRoadmapTasks) * 100) : 0;

  const streak = computeStreak();
  const hrs = (totalMinutes() / 60).toFixed(1);

  // Timer callbacks
  const handleStartTimer = async () => {
    const nextTimer = { running: true, startedAt: Date.now() };
    setTimerState(nextTimer);
    await setStorageItem(`lumos-${username}-timer-state`, nextTimer);
  };

  const handlePauseTimer = async (elapsedSeconds) => {
    const today = todayStr();
    const elapsedMinutes = elapsedSeconds / 60;
    const nextLog = {
      ...studyLog,
      [today]: (studyLog[today] || 0) + elapsedMinutes,
    };
    const nextTimer = { running: false, startedAt: null };

    setStudyLog(nextLog);
    setTimerState(nextTimer);

    await setStorageItem(`lumos-${username}-study-log`, nextLog);
    await setStorageItem(`lumos-${username}-timer-state`, nextTimer);
  };

  const handleAddMinutes = async (mins) => {
    const today = todayStr();
    const nextLog = {
      ...studyLog,
      [today]: (studyLog[today] || 0) + mins,
    };
    setStudyLog(nextLog);
    await setStorageItem(`lumos-${username}-study-log`, nextLog);
  };

  // Reset today's timer — Obliviate!
  const handleResetTimer = async () => {
    const today = todayStr();
    // Stop the timer
    const stopTimer = { running: false, startedAt: null };
    setTimerState(stopTimer);
    await setStorageItem(`lumos-${username}-timer-state`, stopTimer);
    // Wipe today's log
    const nextLog = { ...studyLog, [today]: 0 };
    setStudyLog(nextLog);
    await setStorageItem(`lumos-${username}-study-log`, nextLog);
  };

  // Celebration callbacks
  const handleHourComplete = (hour) => setCelebrationHour(hour);
  const handleDismissCelebration = () => setCelebrationHour(0);

  // Calendar task callbacks
  const handleToggleCalendarTask = async (id, done) => {
    const nextTasks = calendarTasks.map(t => (t.id === id ? { ...t, done } : t));
    setCalendarTasks(nextTasks);
    await setStorageItem(`lumos-${username}-calendar-tasks`, nextTasks);
  };

  const handleEditCalendarTask = async (id, text) => {
    const nextTasks = calendarTasks.map(t => (t.id === id ? { ...t, text } : t));
    setCalendarTasks(nextTasks);
    await setStorageItem(`lumos-${username}-calendar-tasks`, nextTasks);
  };

  const handleDeleteCalendarTask = async (id) => {
    const nextTasks = calendarTasks.filter(t => t.id !== id);
    setCalendarTasks(nextTasks);
    await setStorageItem(`lumos-${username}-calendar-tasks`, nextTasks);
  };

  const handleAddCalendarTask = async (date, text) => {
    const newTask = { id: uid(), date, text, done: false };
    const nextTasks = [...calendarTasks, newTask];
    setCalendarTasks(nextTasks);
    await setStorageItem(`lumos-${username}-calendar-tasks`, nextTasks);
  };

  // Roadmap task & phase callbacks
  const handleToggleRoadmapTask = async (id, done) => {
    const nextTasks = roadmapTasks.map(t => (t.id === id ? { ...t, done } : t));
    setRoadmapTasks(nextTasks);
    await setStorageItem(`lumos-${username}-roadmap-tasks`, nextTasks);
  };

  const handleEditRoadmapTask = async (id, text) => {
    const nextTasks = roadmapTasks.map(t => (t.id === id ? { ...t, text } : t));
    setRoadmapTasks(nextTasks);
    await setStorageItem(`lumos-${username}-roadmap-tasks`, nextTasks);
  };

  const handleDeleteRoadmapTask = async (id) => {
    const nextTasks = roadmapTasks.filter(t => t.id !== id);
    setRoadmapTasks(nextTasks);
    await setStorageItem(`lumos-${username}-roadmap-tasks`, nextTasks);
  };

  const handleAddRoadmapTask = async (phaseId, text) => {
    const newTask = { id: uid(), phaseId, text, done: false };
    const nextTasks = [...roadmapTasks, newTask];
    setRoadmapTasks(nextTasks);
    await setStorageItem(`lumos-${username}-roadmap-tasks`, nextTasks);
  };

  // Schedule event callbacks
  const handleAddScheduleEvent = async (date, event) => {
    const next = { ...scheduleEvents, [date]: [...(scheduleEvents[date] || []), event] };
    setScheduleEvents(next);
    await setStorageItem(`lumos-${username}-schedule-events`, next);
  };

  const handleToggleScheduleEvent = async (date, id, done) => {
    const next = {
      ...scheduleEvents,
      [date]: (scheduleEvents[date] || []).map(e => e.id === id ? { ...e, done } : e),
    };
    setScheduleEvents(next);
    await setStorageItem(`lumos-${username}-schedule-events`, next);
  };

  const handleDeleteScheduleEvent = async (date, id) => {
    const next = {
      ...scheduleEvents,
      [date]: (scheduleEvents[date] || []).filter(e => e.id !== id),
    };
    setScheduleEvents(next);
    await setStorageItem(`lumos-${username}-schedule-events`, next);
  };

  const handleSetIntention = async (date, text) => {
    const next = { ...scheduleIntentions, [date]: text };
    setScheduleIntentions(next);
    await setStorageItem(`lumos-${username}-schedule-intentions`, next);
  };

  const handleEditPhase = async (phaseId, name) => {
    const nextPhases = phases.map(p => (p.id === phaseId ? { ...p, name } : p));
    setPhases(nextPhases);
    await setStorageItem(`lumos-${username}-phases`, nextPhases);
  };

  const handleDeletePhase = async (phaseId) => {
    console.log('[Lumos Debug] handleDeletePhase called with:', phaseId);
    try {
      const nextPhases = phases.filter(p => p.id !== phaseId);
      const nextTasks = roadmapTasks.filter(t => t.phaseId !== phaseId);
      console.log('[Lumos Debug] nextPhases count:', nextPhases.length, 'nextTasks count:', nextTasks.length);
      setPhases(nextPhases);
      setRoadmapTasks(nextTasks);
      await setStorageItem(`lumos-${username}-phases`, nextPhases);
      await setStorageItem(`lumos-${username}-roadmap-tasks`, nextTasks);
      console.log('[Lumos Debug] handleDeletePhase saved successfully.');
    } catch (e) {
      console.error('[Lumos Debug] Error in handleDeletePhase:', e);
    }
  };

  const handleAddPhase = async (name, range) => {
    const nextPhases = [...phases, { id: uid(), roadmapId: activeRoadmapId, name, range }];
    setPhases(nextPhases);
    await setStorageItem(`lumos-${username}-phases`, nextPhases);
  };

  // Multiple roadmaps CRUD handlers
  const handleSelectRoadmap = async (id) => {
    setActiveRoadmapId(id);
    await setStorageItem(`lumos-${username}-active-roadmap-id`, id);
  };

  const handleAddRoadmap = async (name, emoji) => {
    const next = [...roadmaps, { id: uid(), name, emoji }];
    setRoadmaps(next);
    await setStorageItem(`lumos-${username}-roadmaps`, next);
  };

  const handleEditRoadmap = async (id, name) => {
    const next = roadmaps.map(r => r.id === id ? { ...r, name } : r);
    setRoadmaps(next);
    await setStorageItem(`lumos-${username}-roadmaps`, next);
  };

  const handleDeleteRoadmap = async (id) => {
    console.log('[Lumos Debug] handleDeleteRoadmap called with:', id);
    try {
      // Delete roadmap
      const nextRoadmaps = roadmaps.filter(r => r.id !== id);
      console.log('[Lumos Debug] nextRoadmaps count:', nextRoadmaps.length);
      setRoadmaps(nextRoadmaps);
      await setStorageItem(`lumos-${username}-roadmaps`, nextRoadmaps);

      // Delete all phases belonging to this roadmap
      const phasesToDelete = phases.filter(p => p.roadmapId === id);
      const phaseIdsToDelete = phasesToDelete.map(p => p.id);
      const nextPhases = phases.filter(p => p.roadmapId !== id);
      setPhases(nextPhases);
      await setStorageItem(`lumos-${username}-phases`, nextPhases);

      // Delete all tasks belonging to those phases
      const nextTasks = roadmapTasks.filter(t => !phaseIdsToDelete.includes(t.phaseId));
      setRoadmapTasks(nextTasks);
      await setStorageItem(`lumos-${username}-roadmap-tasks`, nextTasks);

      // Reset active ID if we deleted the currently active roadmap
      if (activeRoadmapId === id) {
        const fallbackId = nextRoadmaps[0]?.id || 'default';
        console.log('[Lumos Debug] Resetting active roadmap to:', fallbackId);
        setActiveRoadmapId(fallbackId);
        await setStorageItem(`lumos-${username}-active-roadmap-id`, fallbackId);
      }
      console.log('[Lumos Debug] handleDeleteRoadmap saved successfully.');
    } catch (e) {
      console.error('[Lumos Debug] Error in handleDeleteRoadmap:', e);
    }
  };

  if (loading) {
    return (
      <div className="wrap">
        <div className="loading">
          <div className="spinner"></div>
          <div>Lumos… opening your scroll ✨</div>
        </div>
      </div>
    );
  }

  if (!username) {
    return <Onboarding onSetUsername={handleSetUsername} />;
  }

  return (
    <div className="wrap">
      {/* Background flying characters */}
      <div className="magical-sky">
        <div className="flying-harry">🧹🧙‍♂️</div>
        <div className="flying-hedwig">🦉</div>
        <div className="floating-hogwarts">🏰</div>
      </div>

      {/* HP Celebration overlay */}
      {celebrationHour > 0 && (
        <HourCelebration hour={celebrationHour} onDismiss={handleDismissCelebration} />
      )}

      {/* Guide scroll modal overlay */}
      {showGuide && (
        <UserGuideModal onClose={() => setShowGuide(false)} />
      )}

      <header>
        <div className="header-title-row">
          <div>
            <h1>⚡ Lumos</h1>
            <p className="sub" style={{ fontStyle: 'italic' }}>I solemnly swear that I am up to no good</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Guide scroll trigger button */}
            <button 
              className="ghost" 
              onClick={() => setShowGuide(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                padding: '8px 14px',
                borderRadius: '8px',
                borderColor: 'var(--card-border)'
              }}
            >
              📖 Scroll Guide
            </button>

            <div className="user-profile-badge">
              {editingName ? (
                <div className="name-edit-row">
                  <input
                    className="name-edit-input"
                    value={nameInputVal}
                    onChange={e => setNameInputVal(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleRenameUser(nameInputVal);
                      if (e.key === 'Escape') setEditingName(false);
                    }}
                    onBlur={() => handleRenameUser(nameInputVal)}
                    autoFocus
                    placeholder="New wizard name…"
                  />
                </div>
              ) : (
                <div className="name-display-row">
                  <span className="user-profile-name">🧙 {username}</span>
                  <button
                    className="icon-btn name-edit-btn"
                    title="Rename wizard"
                    onClick={() => { setNameInputVal(username); setEditingName(true); }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <Metrics pct={completionPercentage} streak={streak} hrs={hrs} />

      <div className="tabs">
        <button className={`tab-btn ${activeTab === 'schedule' ? 'active' : ''}`} onClick={() => setActiveTab('schedule')}>
          🗺 Planner
        </button>
        <button className={`tab-btn ${activeTab === 'timer' ? 'active' : ''}`} onClick={() => setActiveTab('timer')}>
          ⏱ Tempus
        </button>
        <button className={`tab-btn ${activeTab === 'calendar' ? 'active' : ''}`} onClick={() => setActiveTab('calendar')}>
          📅 Revelio
        </button>
        <button className={`tab-btn ${activeTab === 'roadmap' ? 'active' : ''}`} onClick={() => setActiveTab('roadmap')}>
          📜 Alohomora
        </button>
      </div>

      <div className={`tab-panel ${activeTab === 'schedule' ? 'active' : ''}`}>
        <SchedulePanel
          events={scheduleEvents}
          intentions={scheduleIntentions}
          onAddEvent={handleAddScheduleEvent}
          onToggleEvent={handleToggleScheduleEvent}
          onDeleteEvent={handleDeleteScheduleEvent}
          onSetIntention={handleSetIntention}
        />
      </div>

      <div className={`tab-panel ${activeTab === 'timer' ? 'active' : ''}`}>
        <TimerPanel
          timerState={timerState}
          todayMin={studyLog[todayStr()] || 0}
          streak={streak}
          totalMin={totalMinutes()}
          onStart={handleStartTimer}
          onPause={handlePauseTimer}
          onAddMinutes={handleAddMinutes}
          onReset={handleResetTimer}
          onHourComplete={handleHourComplete}
        />
      </div>

      <div className={`tab-panel ${activeTab === 'calendar' ? 'active' : ''}`}>
        <CalendarPanel
          calendarTasks={calendarTasks}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          onToggleTask={handleToggleCalendarTask}
          onEditTask={handleEditCalendarTask}
          onDeleteTask={handleDeleteCalendarTask}
          onAddTask={handleAddCalendarTask}
        />
      </div>

      <div className={`tab-panel ${activeTab === 'roadmap' ? 'active' : ''}`}>
        <RoadmapPanel
          phases={phases}
          roadmapTasks={roadmapTasks}
          roadmaps={roadmaps}
          activeRoadmapId={activeRoadmapId}
          onSelectRoadmap={handleSelectRoadmap}
          onAddRoadmap={handleAddRoadmap}
          onEditRoadmap={handleEditRoadmap}
          onDeleteRoadmap={handleDeleteRoadmap}
          onToggleTask={handleToggleRoadmapTask}
          onEditTask={handleEditRoadmapTask}
          onDeleteTask={handleDeleteRoadmapTask}
          onAddTask={handleAddRoadmapTask}
          onEditPhase={handleEditPhase}
          onDeletePhase={handleDeletePhase}
          onAddPhase={handleAddPhase}
        />
      </div>

      <p className="footer-note">
        🪄 <em>Mischief managed.</em> Everything is auto-saved under your wizard name — no private information collected.
      </p>
    </div>
  );
}
