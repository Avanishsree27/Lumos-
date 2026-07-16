import React, { useState, useRef, useEffect } from 'react';

// ─── Inline "Add Phase" banner ────────────────────────────────────────────────
function AddPhaseBanner({ onAdd }) {
  const [open, setOpen]   = useState(false);
  const [name, setName]   = useState('');
  const [range, setRange] = useState('');
  const inputRef = useRef(null);

  const handleOpen = () => {
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed, range.trim());
    setName('');
    setRange('');
    setOpen(false);
  };

  const handleCancel = () => { setOpen(false); setName(''); setRange(''); };

  return (
    <div className="add-phase-banner">
      {!open ? (
        <button className="add-phase-trigger" onClick={handleOpen} id="add-phase-btn">
          <span className="apo-icon">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </span>
          <span>Open a new chapter in this roadmap</span>
          <span className="apo-spell">Alohomora!</span>
        </button>
      ) : (
        <form className="add-phase-form" onSubmit={handleSubmit}>
          <div className="apf-title-row">
            <span className="apf-icon">📜</span>
            <span className="apf-heading">New Chapter</span>
          </div>
          <div className="apf-fields">
            <input
              ref={inputRef}
              type="text"
              placeholder="Chapter name (e.g. DSA Foundations)"
              value={name}
              onChange={e => setName(e.target.value)}
              className="apf-name-input"
              required
            />
            <input
              type="text"
              placeholder="Timeline (optional — e.g. Week 1-2, Jun–Jul)"
              value={range}
              onChange={e => setRange(e.target.value)}
              className="apf-range-input"
            />
          </div>
          <div className="apf-actions">
            <button type="submit" className="primary">
              Create Chapter
            </button>
            <button type="button" className="ghost" onClick={handleCancel}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="roadmap-empty">
      <div className="roadmap-empty-icon">🗺️</div>
      <div className="roadmap-empty-title">Your map awaits, young wizard</div>
      <p className="roadmap-empty-sub">
        Every great journey begins with a single chapter.<br/>
        Add your first phase to unlock this roadmap.
      </p>
    </div>
  );
}

// ─── Main Roadmap Panel ───────────────────────────────────────────────────────
export default function RoadmapPanel({
  phases,
  roadmapTasks,
  roadmaps,
  activeRoadmapId,
  onSelectRoadmap,
  onAddRoadmap,
  onEditRoadmap,
  onDeleteRoadmap,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onAddTask,
  onEditPhase,
  onDeletePhase,
  onAddPhase,
}) {
  const [editingTaskId,   setEditingTaskId]   = useState(null);
  const [editingTaskText, setEditingTaskText] = useState('');
  const [editingPhaseId,  setEditingPhaseId]  = useState(null);
  const [editingPhaseName,setEditingPhaseName]= useState('');
  const [newTaskTexts,    setNewTaskTexts]    = useState({});

  // Roadmap folders creation/editing/deleting states
  const [showAddRoadmap, setShowAddRoadmap] = useState(false);
  const [newRoadmapName, setNewRoadmapName] = useState('');
  const [newRoadmapEmoji, setNewRoadmapEmoji] = useState('📜');
  const [editingRoadmapId, setEditingRoadmapId] = useState(null);
  const [editingRoadmapName, setEditingRoadmapName] = useState('');
  
  // Custom confirmation states to bypass browser dialog issues
  const [confirmDeleteRoadmapId, setConfirmDeleteRoadmapId] = useState(null);
  const [confirmDeletePhaseId, setConfirmDeletePhaseId] = useState(null);

  // Custom accordion open/close state map (default expand first phase)
  const [expandedPhases, setExpandedPhases] = useState({});

  // Set default open state for the first phase when active roadmap phases change
  useEffect(() => {
    const activePhs = phases.filter(p => p.roadmapId === activeRoadmapId);
    if (activePhs.length > 0) {
      setExpandedPhases(prev => {
        // If we don't have any explicit state for the first phase, default it to true
        const firstId = activePhs[0].id;
        if (prev[firstId] === undefined) {
          return { ...prev, [firstId]: true };
        }
        return prev;
      });
    }
  }, [activeRoadmapId, phases]);

  // Auto reset confirmations after 4 seconds
  useEffect(() => {
    if (confirmDeleteRoadmapId) {
      const t = setTimeout(() => setConfirmDeleteRoadmapId(null), 4000);
      return () => clearTimeout(t);
    }
  }, [confirmDeleteRoadmapId]);

  useEffect(() => {
    if (confirmDeletePhaseId) {
      const t = setTimeout(() => setConfirmDeletePhaseId(null), 4000);
      return () => clearTimeout(t);
    }
  }, [confirmDeletePhaseId]);

  const togglePhase = (phaseId) => {
    setExpandedPhases(prev => ({
      ...prev,
      [phaseId]: !prev[phaseId]
    }));
  };

  const handleAddTaskClick = (phaseId) => {
    const trimmed = (newTaskTexts[phaseId] || '').trim();
    if (!trimmed) return;
    onAddTask(phaseId, trimmed);
    setNewTaskTexts(prev => ({ ...prev, [phaseId]: '' }));
  };

  const handleEditTaskClick = (task) => {
    setEditingTaskId(task.id);
    setEditingTaskText(task.text);
  };

  const handleEditTaskCommit = (taskId) => {
    const trimmed = editingTaskText.trim();
    if (trimmed) onEditTask(taskId, trimmed);
    setEditingTaskId(null);
  };

  const handleEditPhaseClick = (e, phase) => {
    e.stopPropagation();
    e.preventDefault();
    setEditingPhaseId(phase.id);
    setEditingPhaseName(phase.name);
  };

  const handleEditPhaseCommit = (phaseId) => {
    const trimmed = editingPhaseName.trim();
    if (trimmed) onEditPhase(phaseId, trimmed);
    setEditingPhaseId(null);
  };

  const handleDeletePhaseClick = (e, phaseId) => {
    e.stopPropagation();
    e.preventDefault();
    if (confirmDeletePhaseId === phaseId) {
      onDeletePhase(phaseId);
      setConfirmDeletePhaseId(null);
    } else {
      setConfirmDeletePhaseId(phaseId);
    }
  };

  const handleAddRoadmapSubmit = (e) => {
    e.preventDefault();
    const name = newRoadmapName.trim();
    if (!name) return;
    onAddRoadmap(name, newRoadmapEmoji);
    setNewRoadmapName('');
    setNewRoadmapEmoji('📜');
    setShowAddRoadmap(false);
  };

  const handleEditRoadmapCommit = (id) => {
    const name = editingRoadmapName.trim();
    if (name) {
      onEditRoadmap(id, name);
    }
    setEditingRoadmapId(null);
  };

  const handleDeleteRoadmapClick = (e, id) => {
    e.stopPropagation();
    e.preventDefault();
    if (roadmaps.length <= 1) {
      alert('You must keep at least one active roadmap folder!');
      return;
    }
    if (confirmDeleteRoadmapId === id) {
      onDeleteRoadmap(id);
      setConfirmDeleteRoadmapId(null);
    } else {
      setConfirmDeleteRoadmapId(id);
    }
  };

  const activeRoadmap = roadmaps.find(r => r.id === activeRoadmapId) || roadmaps[0] || { name: 'Main Roadmap', emoji: '📜' };
  const activePhases = phases.filter(p => p.roadmapId === activeRoadmapId);

  return (
    <div className="rm-layout">
      {/* Left panel: Roadmap folders/directory */}
      <div className="rm-sidebar">
        <div className="rm-sidebar-header">
          <span>📁 Folders</span>
          <button className="ghost add-rm-trigger" onClick={() => setShowAddRoadmap(!showAddRoadmap)}>
            + New
          </button>
        </div>

        {showAddRoadmap && (
          <form className="add-rm-form" onSubmit={handleAddRoadmapSubmit}>
            <div className="add-rm-inputs">
              <select 
                value={newRoadmapEmoji} 
                onChange={e => setNewRoadmapEmoji(e.target.value)}
                className="rm-emoji-select"
              >
                <option value="📜">📜 Scroll</option>
                <option value="💼">💼 Bag</option>
                <option value="🎯">🎯 Target</option>
                <option value="📚">📚 Book</option>
                <option value="🔮">🔮 Orb</option>
                <option value="🧙‍♂️">🧙‍♂️ Wizard</option>
                <option value="⚔️">⚔️ Sword</option>
                <option value="🌿">🌿 Herb</option>
              </select>
              <input
                type="text"
                placeholder="Folder name..."
                value={newRoadmapName}
                onChange={e => setNewRoadmapName(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="add-rm-actions">
              <button type="submit" className="primary btn-xs">Add</button>
              <button type="button" className="ghost btn-xs" onClick={() => setShowAddRoadmap(false)}>Cancel</button>
            </div>
          </form>
        )}

        <div className="rm-folder-list">
          {roadmaps.map(rm => {
            const isSelected = rm.id === activeRoadmapId;
            const rmPhases = phases.filter(p => p.roadmapId === rm.id);
            const rmPhIds = rmPhases.map(p => p.id);
            const rmTasks = roadmapTasks.filter(t => rmPhIds.includes(t.phaseId));
            const doneCount = rmTasks.filter(t => t.done).length;
            const isConfirming = confirmDeleteRoadmapId === rm.id;

            return (
              <div
                key={rm.id}
                className={`rm-folder-item ${isSelected ? 'active' : ''}`}
                onClick={() => onSelectRoadmap(rm.id)}
                style={{
                  borderColor: isConfirming ? '#ef4444' : '',
                  background: isConfirming ? 'rgba(239,68,68,0.06)' : ''
                }}
              >
                {editingRoadmapId === rm.id ? (
                  <input
                    type="text"
                    className="edit-input"
                    value={editingRoadmapName}
                    onChange={e => setEditingRoadmapName(e.target.value)}
                    onBlur={() => handleEditRoadmapCommit(rm.id)}
                    onKeyDown={e => { if (e.key === 'Enter') handleEditRoadmapCommit(rm.id); }}
                    onClick={e => e.stopPropagation()}
                    autoFocus
                  />
                ) : (
                  <span className="rm-folder-title">
                    <span className="rm-folder-emoji">{isConfirming ? '🗑️' : (rm.emoji || '📜')}</span>
                    <span className="rm-folder-name" style={{ color: isConfirming ? '#fca5a5' : '' }}>
                      {isConfirming ? 'Confirm Delete?' : rm.name}
                    </span>
                  </span>
                )}

                <div className="rm-folder-meta">
                  {!isConfirming && <span className="rm-folder-count">{doneCount}/{rmTasks.length}</span>}
                  
                  {/* Intercept all click events directly inside buttons to prevent bubble selection */}
                  <div className="rm-folder-actions" style={{ opacity: isConfirming ? 1 : undefined }}>
                    {!isConfirming ? (
                      <>
                        <button
                          className="icon-btn xs"
                          title="Rename Folder"
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            setEditingRoadmapId(rm.id);
                            setEditingRoadmapName(rm.name);
                          }}
                        >
                          ✏️
                        </button>
                        <button
                          className="icon-btn xs"
                          title="Delete Folder"
                          onClick={(e) => handleDeleteRoadmapClick(e, rm.id)}
                        >
                          ✕
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="icon-btn xs"
                          title="Confirm Delete"
                          style={{ color: '#fca5a5', background: 'rgba(239,68,68,0.2)', padding: '2px 6px' }}
                          onClick={(e) => handleDeleteRoadmapClick(e, rm.id)}
                        >
                          Delete
                        </button>
                        <button
                          className="icon-btn xs"
                          title="Cancel"
                          style={{ padding: '2px 6px' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            setConfirmDeleteRoadmapId(null);
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right panel: Active Roadmap phase/tasks */}
      <div className="rm-content">
        <div className="rm-content-header">
          <h2>{activeRoadmap.emoji} {activeRoadmap.name}</h2>
          <p className="rm-content-subtitle">Chapters & Spells for this journey</p>
        </div>

        {/* Inline phase creator */}
        <AddPhaseBanner onAdd={onAddPhase} />

        {activePhases.length === 0 && <EmptyState />}

        <div className="rm-phases-list">
          {activePhases.map((phase) => {
            const items     = roadmapTasks.filter(t => t.phaseId === phase.id);
            const doneCount = items.filter(t => t.done).length;
            const phasePct  = items.length ? Math.round((doneCount / items.length) * 100) : 0;
            const inputVal  = newTaskTexts[phase.id] || '';
            const isConfirmingPhase = confirmDeletePhaseId === phase.id;
            const isOpen = !!expandedPhases[phase.id];

            return (
              <div 
                key={phase.id} 
                className={`phase-details ${isOpen ? 'open' : ''}`}
              >
                <div className="phase-summary" onClick={() => togglePhase(phase.id)}>
                  <div className="ph-info">
                    {editingPhaseId === phase.id ? (
                      <input
                        type="text"
                        className="edit-input"
                        value={editingPhaseName}
                        onChange={e => setEditingPhaseName(e.target.value)}
                        onBlur={() => handleEditPhaseCommit(phase.id)}
                        onClick={e => e.stopPropagation()}
                        onKeyDown={e => { if (e.key === 'Enter') handleEditPhaseCommit(phase.id); }}
                        autoFocus
                      />
                    ) : (
                      <div className="ph-name" onClick={e => handleEditPhaseClick(e, phase)}>
                        📖 {phase.name}
                      </div>
                    )}
                    {phase.range && <div className="ph-range">⏳ {phase.range}</div>}
                  </div>

                  <div className="ph-meta">
                    <span className="ph-count">{doneCount}/{items.length}</span>
                    <div className="mini-bar">
                      <div className="mini-fill" style={{ width: `${phasePct}%` }} />
                    </div>
                    
                    {/* Chapter Delete Button area */}
                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                      {isConfirmingPhase ? (
                        <>
                          <button 
                            className="icon-btn" 
                            style={{ 
                              color: '#ef4444', 
                              fontSize: '11px', 
                              fontWeight: '600',
                              background: 'rgba(239,68,68,0.12)', 
                              padding: '2px 8px',
                              borderRadius: '4px' 
                            }} 
                            onClick={e => handleDeletePhaseClick(e, phase.id)}
                          >
                            Confirm Delete?
                          </button>
                          <button 
                            className="icon-btn" 
                            style={{ fontSize: '11px', padding: '2px 6px' }}
                            onClick={e => { e.stopPropagation(); e.preventDefault(); setConfirmDeletePhaseId(null); }}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button 
                          className="icon-btn" 
                          title="Delete Chapter" 
                          onClick={e => handleDeletePhaseClick(e, phase.id)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                          </svg>
                        </button>
                      )}
                    </div>

                    <svg className="chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 18l6-6-6-6"/>
                    </svg>
                  </div>
                </div>

                {isOpen && (
                  <div className="item-list">
                    {items.map(t => (
                      <label key={t.id} className={`task-row ${t.done ? 'done' : ''}`}>
                        <input
                          type="checkbox"
                          checked={t.done}
                          onChange={e => onToggleTask(t.id, e.target.checked)}
                        />
                        {editingTaskId === t.id ? (
                          <input
                            type="text"
                            className="edit-input"
                            value={editingTaskText}
                            onChange={e => setEditingTaskText(e.target.value)}
                            onBlur={() => handleEditTaskCommit(t.id)}
                            onKeyDown={e => { if (e.key === 'Enter') handleEditTaskCommit(t.id); }}
                            autoFocus
                          />
                        ) : (
                          <span className="txt" onClick={() => handleEditTaskClick(t)}>{t.text}</span>
                        )}
                        <button className="icon-btn" onClick={() => onDeleteTask(t.id)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                          </svg>
                        </button>
                      </label>
                    ))}

                    <div className="add-row">
                      <input
                        type="text"
                        placeholder="🪄 Add a spell to this chapter…"
                        value={inputVal}
                        onChange={e => setNewTaskTexts(prev => ({ ...prev, [phase.id]: e.target.value }))}
                        onKeyDown={e => { if (e.key === 'Enter') handleAddTaskClick(phase.id); }}
                      />
                      <button className="primary" onClick={() => handleAddTaskClick(phase.id)}>Add</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
