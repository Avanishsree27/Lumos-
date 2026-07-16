import React, { useState } from 'react';

const pad = (n) => (n < 10 ? '0' + n : '' + n);

export default function CalendarPanel({
  calendarTasks,
  selectedDate,
  setSelectedDate,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onAddTask,
}) {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editText, setEditText] = useState('');
  const [newTaskText, setNewTaskText] = useState('');

  const prevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear(prev => prev - 1);
    } else {
      setCalMonth(prev => prev - 1);
    }
  };

  const nextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear(prev => prev + 1);
    } else {
      setCalMonth(prev => prev + 1);
    }
  };

  const firstDay = new Date(calYear, calMonth, 1);
  const startDow = firstDay.getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const monthLabel = firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const dows = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const dayCells = [];

  for (let i = 0; i < startDow; i++) {
    dayCells.push(<div key={`empty-${i}`} className="cal-day empty"></div>);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${calYear}-${pad(calMonth + 1)}-${pad(day)}`;
    const dayTasks = calendarTasks.filter(t => t.date === dateStr);
    const hasTasks = dayTasks.length > 0;
    const allDone = hasTasks && dayTasks.every(t => t.done);

    let classes = 'cal-day';
    if (dateStr === selectedDate) classes += ' selected';
    if (dateStr === todayStr) classes += ' today';
    if (allDone) classes += ' all-done';

    dayCells.push(
      <div
        key={dateStr}
        className={classes}
        onClick={() => setSelectedDate(dateStr)}
      >
        {day}
        {hasTasks && <div className="cal-dot"></div>}
      </div>
    );
  }

  const selectedDayTasks = calendarTasks.filter(t => t.date === selectedDate);
  const formattedSelectedDate = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleAddNewTask = () => {
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    onAddTask(selectedDate, trimmed);
    setNewTaskText('');
  };

  const handleEditClick = (task) => {
    setEditingTaskId(task.id);
    setEditText(task.text);
  };

  const handleEditCommit = (taskId) => {
    const trimmed = editText.trim();
    if (trimmed) {
      onEditTask(taskId, trimmed);
    }
    setEditingTaskId(null);
  };

  return (
    <div className="card">
      <div className="rm-content-header" style={{ marginBottom: '16px' }}>
        <h2>📅 Revelio Calendar</h2>
        <p className="rm-content-subtitle">Map out study sessions and exams by date</p>
      </div>

      <div className="cal-header">
        <span className="month-label">🔮 {monthLabel}</span>
        <div className="cal-nav">
          <button onClick={prevMonth} aria-label="Previous month">&lsaquo;</button>
          <button onClick={nextMonth} aria-label="Next month">&rsaquo;</button>
        </div>
      </div>

      <div className="cal-grid">
        {dows.map((dow, idx) => (
          <div key={`dow-${idx}`} className="cal-dow">{dow}</div>
        ))}
        {dayCells}
      </div>

      <div className="day-panel">
        <div className="day-panel-title">📜 {formattedSelectedDate}</div>
        
        <div className="task-list-container">
          {selectedDayTasks.length > 0 ? (
            selectedDayTasks.map(t => (
              <div key={t.id} className={`task-row ${t.done ? 'done' : ''}`}>
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={(e) => onToggleTask(t.id, e.target.checked)}
                />
                
                {editingTaskId === t.id ? (
                  <input
                    type="text"
                    className="edit-input"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onBlur={() => handleEditCommit(t.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleEditCommit(t.id);
                    }}
                    autoFocus
                  />
                ) : (
                  <span className="txt" onClick={() => handleEditClick(t)}>
                    {t.text}
                  </span>
                )}

                <button className="icon-btn" onClick={() => onDeleteTask(t.id)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>
            ))
          ) : (
            <p style={{ fontSize: '13px', color: 'var(--ink-faint)', margin: '4px 0 12px', fontStyle: 'italic' }}>
              No spells scheduled for this day yet.
            </p>
          )}
        </div>

        <div className="add-row">
          <input
            type="text"
            placeholder="🪄 Inscribe a task in the Daily Prophet..."
            value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddNewTask();
            }}
          />
          <button className="primary" onClick={handleAddNewTask}>Schedule</button>
        </div>
      </div>
    </div>
  );
}
