import React, { useState } from 'react';

const todayStr = () => new Date().toISOString().slice(0, 10);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function Section({ label, icon, children, count, doneCount }) {
  return (
    <div className="todo-section">
      <div className="todo-section-header">
        <div className="todo-section-title-row">
          <span className="todo-section-icon">{icon}</span>
          <span className="todo-section-label">{label}</span>
        </div>
        <span className="todo-section-count">
          {doneCount}/{count}
        </span>
      </div>
      <div className="todo-section-body">{children}</div>
    </div>
  );
}

function TodoItem({ text, done, onToggle, onDelete, onEdit, editPlaceholder }) {
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState(text);

  const commitEdit = () => {
    const trimmed = editVal.trim();
    if (trimmed && trimmed !== text) {
      onEdit(trimmed);
    }
    setEditing(false);
  };

  return (
    <div className={`todo-item ${done ? 'done' : ''}`}>
      <button
        className={`todo-checkbox ${done ? 'checked' : ''}`}
        onClick={onToggle}
        aria-label={done ? 'Mark incomplete' : 'Mark complete'}
      >
        {done && (
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      {editing ? (
        <input
          className="todo-edit-input"
          value={editVal}
          onChange={e => setEditVal(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={e => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') setEditing(false); }}
          autoFocus
        />
      ) : (
        <span
          className="todo-text"
          onClick={() => onEdit && setEditing(true)}
          style={{ cursor: onEdit ? 'pointer' : 'default' }}
        >
          {text}
        </span>
      )}

      {onDelete && (
        <button className="icon-btn todo-delete-btn" onClick={onDelete}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default function TodosPanel({
  calendarTasks,
  roadmapTasks,
  phases,
  personalTodos,
  onToggleCalendarTask,
  onToggleRoadmapTask,
  onAddPersonalTodo,
  onTogglePersonalTodo,
  onDeletePersonalTodo,
  onEditPersonalTodo,
}) {
  const [newTodo, setNewTodo] = useState('');

  const today = todayStr();
  const todayCalTasks = calendarTasks.filter(t => t.date === today);
  const todayFormatted = new Date(today + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric'
  });

  const handleAddTodo = () => {
    const trimmed = newTodo.trim();
    if (!trimmed) return;
    onAddPersonalTodo(trimmed);
    setNewTodo('');
  };

  // Group roadmap tasks by phase for display
  const phaseMap = Object.fromEntries(phases.map(p => [p.id, p.name]));

  const calDone = todayCalTasks.filter(t => t.done).length;
  const rmDone = roadmapTasks.filter(t => t.done).length;
  const ptDone = personalTodos.filter(t => t.done).length;

  return (
    <div className="todos-container">
      <div className="todos-date-banner">
        <div className="todos-date-label">{todayFormatted}</div>
        <div className="todos-overall-pct">
          {Math.round(
            (calDone + rmDone + ptDone) /
            Math.max(1, todayCalTasks.length + roadmapTasks.length + personalTodos.length) * 100
          )}% done today
        </div>
      </div>

      {/* Section 1: Today's Schedule (from calendar) */}
      <Section
        label="Today's Schedule"
        icon="📅"
        count={todayCalTasks.length}
        doneCount={calDone}
      >
        {todayCalTasks.length === 0 ? (
          <p className="todo-empty-msg">No calendar tasks for today. Go to the Calendar tab to add some.</p>
        ) : (
          todayCalTasks.map(t => (
            <TodoItem
              key={t.id}
              text={t.text}
              done={t.done}
              onToggle={() => onToggleCalendarTask(t.id, !t.done)}
            />
          ))
        )}
      </Section>

      {/* Section 2: Roadmap Tasks */}
      <Section
        label="Roadmap Tasks"
        icon="🗺️"
        count={roadmapTasks.length}
        doneCount={rmDone}
      >
        {roadmapTasks.length === 0 ? (
          <p className="todo-empty-msg">No roadmap tasks yet. Go to the Roadmap tab to add phases and tasks.</p>
        ) : (
          roadmapTasks.map(t => (
            <div key={t.id} className="todo-item-wrapper">
              <span className="todo-phase-tag">{phaseMap[t.phaseId] || 'General'}</span>
              <TodoItem
                text={t.text}
                done={t.done}
                onToggle={() => onToggleRoadmapTask(t.id, !t.done)}
              />
            </div>
          ))
        )}
      </Section>

      {/* Section 3: Personal Tasks */}
      <Section
        label="Personal Tasks"
        icon="✏️"
        count={personalTodos.length}
        doneCount={ptDone}
      >
        {personalTodos.length === 0 && (
          <p className="todo-empty-msg">No personal tasks yet. Add one below.</p>
        )}
        {personalTodos.map(t => (
          <TodoItem
            key={t.id}
            text={t.text}
            done={t.done}
            onToggle={() => onTogglePersonalTodo(t.id, !t.done)}
            onDelete={() => onDeletePersonalTodo(t.id)}
            onEdit={(text) => onEditPersonalTodo(t.id, text)}
          />
        ))}
        <div className="add-row" style={{ marginTop: '12px' }}>
          <input
            type="text"
            placeholder="Add a personal task…"
            value={newTodo}
            onChange={e => setNewTodo(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleAddTodo(); }}
          />
          <button className="primary" onClick={handleAddTodo}>Add</button>
        </div>
      </Section>
    </div>
  );
}
