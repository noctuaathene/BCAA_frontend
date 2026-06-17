import logo from './logo.svg';
import './App.css';

import React, { useState, useRef, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, MoreVertical, Plus, X, Pencil, Trash2, Check, Menu } from "lucide-react";

// ---------- date helpers ----------
const toKey = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
const isSameDay = (a, b) => toKey(a) === toKey(b);
const addDays = (d, n) => {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
};
const formatHeadline = (d, today) => {
  if (isSameDay(d, today)) return "Today";
  if (isSameDay(d, addDays(today, -1))) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
};
const formatSub = (d) => d.toLocaleDateString(undefined, { year: "numeric" });

// ---------- seed data ----------
const seedHabits = [
  { id: "h1", name: "Morning pages", description: "Three pages, longhand, before coffee." },
  { id: "h2", name: "Move my body", description: "Walk, stretch, or lift — twenty minutes minimum." },
  { id: "h3", name: "Read", description: "Anything but a screen, for at least fifteen minutes." },
];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// ---------- Kebab menu ----------
function KebabMenu({ onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="ht-kebab-wrap" ref={ref}>
      <button
        type="button"
        className="ht-kebab-btn"
        aria-label="Habit options"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreVertical size={18} strokeWidth={2} />
      </button>
      {open && (
        <div className="ht-kebab-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            className="ht-kebab-item"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
          >
            <Pencil size={15} strokeWidth={2} />
            <span>Edit</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="ht-kebab-item ht-kebab-item--danger"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            <Trash2 size={15} strokeWidth={2} />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ---------- Habit Modal (create / edit) ----------
function HabitModal({ initial, onClose, onSave }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [error, setError] = useState("");
  const nameRef = useRef(null);
  const isEdit = Boolean(initial);

  useEffect(() => {
    nameRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give your habit a name.");
      nameRef.current?.focus();
      return;
    }
    onSave({ name: trimmed, description: description.trim() });
  };

  return (
    <div className="ht-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ht-modal" role="dialog" aria-modal="true" aria-labelledby="ht-modal-title">
        <div className="ht-modal-head">
          <h2 id="ht-modal-title">{isEdit ? "Edit habit" : "New habit"}</h2>
          <button type="button" className="ht-icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} strokeWidth={2} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="ht-modal-form">
          <label className="ht-field">
            <span className="ht-field-label">Habit name</span>
            <input
              ref={nameRef}
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Drink more water"
              maxLength={60}
              className="ht-input"
            />
          </label>
          {error && <p className="ht-field-error">{error}</p>}
          <label className="ht-field">
            <span className="ht-field-label">Habit description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A short note on what this means for you (optional)"
              maxLength={200}
              rows={3}
              className="ht-textarea"
            />
          </label>
          <div className="ht-modal-actions">
            <button type="button" className="ht-btn ht-btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ht-btn ht-btn--primary">
              {isEdit ? "Save changes" : "Add habit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---------- Delete confirm ----------
function ConfirmDelete({ habitName, onCancel, onConfirm }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="ht-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="ht-modal ht-modal--small" role="dialog" aria-modal="true" aria-labelledby="ht-confirm-title">
        <div className="ht-modal-head">
          <h2 id="ht-confirm-title">Delete habit?</h2>
          <button type="button" className="ht-icon-btn" aria-label="Close" onClick={onCancel}>
            <X size={18} strokeWidth={2} />
          </button>
        </div>
        <div className="ht-modal-form">
          <p className="ht-confirm-text">
            "{habitName}" and all of its tracked days will be removed. This can't be undone.
          </p>
          <div className="ht-modal-actions">
            <button type="button" className="ht-btn ht-btn--ghost" onClick={onCancel}>
              Cancel
            </button>
            <button type="button" className="ht-btn ht-btn--danger" onClick={onConfirm}>
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Habit Row ----------
function HabitRow({ habit, checked, onToggle, onEdit, onDelete }) {
  return (
    <li className="ht-row">
      <button
        type="button"
        className={`ht-checkbox ${checked ? "is-checked" : ""}`}
        role="checkbox"
        aria-checked={checked}
        aria-label={checked ? `Mark ${habit.name} as not done` : `Mark ${habit.name} as done`}
        onClick={onToggle}
      >
        {checked && <Check size={15} strokeWidth={3} />}
      </button>

      <div className="ht-row-text" onClick={onToggle} role="presentation">
        <span className={`ht-row-name ${checked ? "is-checked" : ""}`}>{habit.name}</span>
        {habit.description && <span className="ht-row-desc">{habit.description}</span>}
      </div>

      <KebabMenu onEdit={onEdit} onDelete={onDelete} />
    </li>
  );
}

// ---------- Main App ----------
export default function HabitTracker() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [selectedDate, setSelectedDate] = useState(today);
  const [habits, setHabits] = useState(seedHabits);
  // completions: { [dateKey]: Set(habitId) }
  const [completions, setCompletions] = useState({});

  const [showNewModal, setShowNewModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [deletingHabit, setDeletingHabit] = useState(null);

  const isToday = isSameDay(selectedDate, today);
  const dateKey = toKey(selectedDate);
  const checkedSet = completions[dateKey] ?? new Set();

  const goPrevDay = () => setSelectedDate((d) => addDays(d, -1));
  const goNextDay = () => {
    setSelectedDate((d) => {
      const next = addDays(d, 1);
      return next > today ? d : next;
    });
  };

  const toggleHabit = useCallback(
    (habitId) => {
      setCompletions((prev) => {
        const current = new Set(prev[dateKey] ?? []);
        if (current.has(habitId)) current.delete(habitId);
        else current.add(habitId);
        return { ...prev, [dateKey]: current };
      });
    },
    [dateKey]
  );

  const addHabit = ({ name, description }) => {
    setHabits((prev) => [...prev, { id: uid(), name, description }]);
    setShowNewModal(false);
  };

  const saveEditedHabit = ({ name, description }) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === editingHabit.id ? { ...h, name, description } : h))
    );
    setEditingHabit(null);
  };

  const confirmDelete = () => {
    const id = deletingHabit.id;
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setCompletions((prev) => {
      const next = {};
      for (const [k, set] of Object.entries(prev)) {
        const s = new Set(set);
        s.delete(id);
        next[k] = s;
      }
      return next;
    });
    setDeletingHabit(null);
  };

  const doneCount = habits.filter((h) => checkedSet.has(h.id)).length;

  return (
    <div className="ht-root">
      {/* Navigation */}
      <nav className="ht-nav">
        <div className="ht-nav-brand">
          <div className="ht-nav-mark">
            <Check size={16} strokeWidth={3} />
          </div>
          <span className="ht-nav-title">Habitline</span>
        </div>
        <button type="button" className="ht-icon-btn" aria-label="Menu">
          <Menu size={20} strokeWidth={2} />
        </button>
      </nav>

      {/* Date strip */}
      <div className="ht-date-strip">
        <button type="button" className="ht-date-chevron" aria-label="Previous day" onClick={goPrevDay}>
          <ChevronLeft size={19} strokeWidth={2.2} />
        </button>
        <div className="ht-date-display">
          <div className="ht-date-headline">{formatHeadline(selectedDate, today)}</div>
          <div className="ht-date-sub">{formatSub(selectedDate)}</div>
        </div>
        <button
          type="button"
          className="ht-date-chevron"
          aria-label="Next day"
          onClick={goNextDay}
          disabled={isToday}
        >
          <ChevronRight size={19} strokeWidth={2.2} />
        </button>
      </div>

      {habits.length > 0 && (
        <p className="ht-progress-line">
          <strong>{doneCount}</strong> of {habits.length} done
        </p>
      )}

      {/* Habit list */}
      <div className="ht-list-wrap">
        {habits.length === 0 ? (
          <div className="ht-empty">
            <div className="ht-empty-title">No habits yet</div>
            <div className="ht-empty-sub">Tap the + button below to add your first one.</div>
          </div>
        ) : (
          <ul className="ht-list">
            {habits.map((habit) => (
              <HabitRow
                key={habit.id}
                habit={habit}
                checked={checkedSet.has(habit.id)}
                onToggle={() => toggleHabit(habit.id)}
                onEdit={() => setEditingHabit(habit)}
                onDelete={() => setDeletingHabit(habit)}
              />
            ))}
          </ul>
        )}
      </div>

      {/* FAB */}
      <button type="button" className="ht-fab" aria-label="Add new habit" onClick={() => setShowNewModal(true)}>
        <Plus size={26} strokeWidth={2.4} />
      </button>

      {/* New habit modal */}
      {showNewModal && (
        <HabitModal onClose={() => setShowNewModal(false)} onSave={addHabit} />
      )}

      {/* Edit habit modal */}
      {editingHabit && (
        <HabitModal
          initial={editingHabit}
          onClose={() => setEditingHabit(null)}
          onSave={saveEditedHabit}
        />
      )}

      {/* Delete confirm */}
      {deletingHabit && (
        <ConfirmDelete
          habitName={deletingHabit.name}
          onCancel={() => setDeletingHabit(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}

