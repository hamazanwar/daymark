import { useEffect, useMemo, useState } from "react";
import {
  Sun,
  Moon,
  Plus,
  Check,
  Pencil,
  Trash2,
  ArrowRightLeft,
  LogOut,
  ListTodo,
  X,
  Sparkles,
} from "lucide-react";
import api from "./api";

const QUADRANTS = [
  {
    id: "do-first",
    title: "Do First",
    subtitle: "Urgent · Important",
    hint: "Do it now",
    tone: "red",
  },
  {
    id: "schedule",
    title: "Schedule",
    subtitle: "Not urgent · Important",
    hint: "Decide when",
    tone: "blue",
  },
  {
    id: "delegate",
    title: "Delegate",
    subtitle: "Urgent · Not important",
    hint: "Who can help?",
    tone: "amber",
  },
  {
    id: "drop",
    title: "Drop",
    subtitle: "Not urgent · Not important",
    hint: "Consider removing",
    tone: "muted",
  },
];
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const dateLabel = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${mode}`, {
        name,
        email,
        password,
      });
      localStorage.setItem("dts_token", data.token);
      onAuth(data.user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Check that the server is running.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <div className="brand-mark">
          <ListTodo size={22} />
        </div>
        <p className="eyebrow">A LITTLE MORE INTENTIONAL</p>
        <h1>{mode === "login" ? "Welcome back." : "Create your space."}</h1>
        <p className="muted">Keep your priorities clear and your day moving.</p>
        <form onSubmit={submit} className="auth-form">
          {mode === "register" && (
            <label>
              Your name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
                maxLength={80}
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              minLength={8}
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="primary full" disabled={busy}>
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Log in"
                : "Create account"}
          </button>
        </form>
        <p className="switch-auth">
          {mode === "login" ? "New here?" : "Already have an account?"}{" "}
          <button
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Create an account" : "Log in"}
          </button>
        </p>
      </div>
    </main>
  );
}

function TaskCard({ task, onToggle, onEdit, onDelete, onMove }) {
  return (
    <div className={`task-card ${task.completed ? "is-complete" : ""}`}>
      <button
        className="check-btn"
        aria-label="Toggle completion"
        onClick={() => onToggle(task)}
      >
        {task.completed && <Check size={14} />}
      </button>
      <span className="task-title">{task.title}</span>
      <div className="task-actions">
        <button title="Move task" onClick={() => onMove(task)}>
          <ArrowRightLeft size={15} />
        </button>
        <button title="Edit task" onClick={() => onEdit(task)}>
          <Pencil size={15} />
        </button>
        <button title="Delete task" onClick={() => onDelete(task)}>
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [theme, setTheme] = useState(
    localStorage.getItem("dts_theme") || "dark",
  );
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);
  const [draft, setDraft] = useState("");
  const [targetQuadrant, setTargetQuadrant] = useState("do-first");
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState("");
  const [confirmDialog, setConfirmDialog] = useState(null);
const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("dts_theme", theme);
  }, [theme]);
  useEffect(() => {
    const token = localStorage.getItem("dts_token");
    if (!token) {
      setChecking(false);
      return;
    }
    api
      .get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => localStorage.removeItem("dts_token"))
      .finally(() => setChecking(false));
  }, []);
  useEffect(() => {
    if (!user) return;
    setLoading(true);
    api
      .get("/tasks")
      .then(({ data }) => setTasks(data.tasks))
      .catch((err) =>
        showNotice(err.response?.data?.message || "Could not load tasks"),
      )
      .finally(() => setLoading(false));
  }, [user]);

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2800);
  }
  function logout() {
    localStorage.removeItem("dts_token");
    setUser(null);
    setTasks([]);
  }
  
async function addOrUpdate(e) {
  e.preventDefault();

  const title = draft.trim();
  if (!title) return;

  try {
    if (editingId) {
      // Update both title and quadrant
      const { data } = await api.patch(`/tasks/${editingId}`, {
        title,
        quadrant: targetQuadrant,
      });

      setTasks((current) =>
        current.map((task) =>
          task._id === editingId ? data.task : task
        )
      );

      showNotice("Task updated successfully");
    } else {
      // Create new task
      const { data } = await api.post("/tasks", {
        title,
        quadrant: targetQuadrant,
      });

      setTasks((current) => [data.task, ...current]);

      showNotice("Task added successfully");
    }

    setModal(null);
    setDraft("");
    setEditingId(null);
  } catch (err) {
    showNotice(
      err.response?.data?.message || "Could not save task"
    );
  }
}

  async function toggleTask(task) {
    try {
      const { data } = await api.patch(`/tasks/${task._id}`, {
        completed: !task.completed,
      });
      setTasks((current) =>
        current.map((t) => (t._id === task._id ? data.task : t)),
      );
    } catch {
      showNotice("Could not update task");
    }
  }
  function openAdd(quadrant) {
    setDraft("");
    setEditingId(null);
    setTargetQuadrant(quadrant);
    setModal({ type: "task" });
  }
  function openEdit(task) {
    setDraft(task.title);
    setEditingId(task._id);
    setTargetQuadrant(task.quadrant);
    setModal({ type: "task" });
  }
  function deleteTask(task) {
  setConfirmDialog({
    type: "delete",
    task,
    title: "Delete this task?",
    message: `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
  });
}
  function openMove(task) {
    setEditingId(task._id);
    setTargetQuadrant(task.quadrant);
    setModal({ type: "move", task });
  }
  async function moveTask(e) {
    e.preventDefault();
    try {
      const { data } = await api.patch(`/tasks/${editingId}`, {
        quadrant: targetQuadrant,
      });
      setTasks((current) =>
        current.map((t) => (t._id === editingId ? data.task : t)),
      );
      setModal(null);
    } catch {
      showNotice("Could not move task");
    }
  }
  function clearCompleted() {
  if (!tasks.some((task) => task.completed)) return;

  setConfirmDialog({
    type: "clear",
    title: "Clear completed tasks?",
    message: "All completed tasks will be permanently deleted. This action cannot be undone.",
  });
}

async function handleConfirmDelete() {
  if (!confirmDialog || deleting) return;

  setDeleting(true);

  try {
    if (confirmDialog.type === "delete") {
      const task = confirmDialog.task;

      await api.delete(`/tasks/${task._id}`);

      setTasks((current) =>
        current.filter((t) => t._id !== task._id)
      );

      showNotice("Task deleted successfully");
    }

    if (confirmDialog.type === "clear") {
      await api.delete("/tasks");

      setTasks((current) =>
        current.filter((task) => !task.completed)
      );

      showNotice("Completed tasks cleared");
    }

    setConfirmDialog(null);
  } catch {
    showNotice("Something went wrong. Please try again.");
  } finally {
    setDeleting(false);
  }
}

  const completedToday = tasks.filter(
    (t) =>
      t.completed &&
      t.completedAt &&
      todayKey() === new Date(t.completedAt).toLocaleDateString("en-CA"),
  ).length;
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const remaining = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  if (checking)
    return <div className="loading-screen">Getting your workspace ready…</div>;
  if (!user) return <AuthScreen onAuth={setUser} />;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark small">
            <ListTodo size={18} />
          </span>
          <span>
            daymark<span className="brand-dot">.</span>
          </span>
        </a>
        <div className="top-actions">
          <button
            className="icon-button"
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <span className="user-name">{user.name}</span>
          <button className="icon-button" title="Log out" onClick={logout}>
            <LogOut size={17} />
          </button>
        </div>
      </header>
      <section className="intro">
        <div>
          <p className="eyebrow">YOUR PERSONAL TASK SPACE</p>
          <h1>Make room for what matters.</h1>
          <p className="muted">
            {dateLabel.format(new Date())} <span className="date-dot">·</span>{" "}
            One thing at a time.
          </p>
        </div>
        <div className="progress-card">
          <div className="progress-top">
            <span>Daily progress</span>
            <strong>{percent}%</strong>
          </div>
          <div className="progress-track">
            <div style={{ width: `${percent}%` }} />
          </div>
          <div className="stats">
            <span>
              <b>{total}</b> total
            </span>
            <span>
              <b>{completedToday}</b> done today
            </span>
            <span>
              <b>{remaining}</b> remaining
            </span>
          </div>
        </div>
      </section>
      <div className="matrix-heading">
        <div>
          <h2>Your matrix</h2>
          <p className="muted">Sort your tasks by urgency and importance.</p>
        </div>
        <button className="text-button" onClick={clearCompleted}>
          <Trash2 size={15} /> Clear completed
        </button>
      </div>
      {loading ? (
        <div className="empty-loading">Loading your saved tasks…</div>
      ) : (
        <section className="matrix">
          {QUADRANTS.map((q) => (
            <article className={`quadrant ${q.tone}`} key={q.id}>
              <div className="quadrant-head">
                <div>
                  <div className="quadrant-title-row">
                    <span className="tone-dot" />
                    <h3>{q.title}</h3>
                  </div>
                  <p>{q.subtitle}</p>
                </div>
                <span className="count">
                  {tasks.filter((t) => t.quadrant === q.id).length}
                </span>
              </div>
              <div className="task-list">
                {tasks
                  .filter((t) => t.quadrant === q.id)
                  .map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onToggle={toggleTask}
                      onEdit={openEdit}
                      onDelete={deleteTask}
                      onMove={openMove}
                    />
                  ))}
                {tasks.filter((t) => t.quadrant === q.id).length === 0 && (
                  <div className="empty-state">
                    <Sparkles size={17} />
                    <span>Nothing here yet</span>
                    <small>{q.hint}</small>
                  </div>
                )}
              </div>
              <button className="add-task" onClick={() => openAdd(q.id)}>
                <Plus size={16} /> Add a task
              </button>
            </article>
          ))}
        </section>
      )}
      <footer className="footer">
        <span>Keep it simple. Keep moving.</span>
        <span>
          Tasks stay saved to your account, including unfinished tasks.
        </span>
      </footer>
      {notice && <div className="toast">{notice}</div>}
      {confirmDialog && (
  <div
    className="confirm-backdrop"
    onMouseDown={(e) => {
      if (e.target === e.currentTarget && !deleting) {
        setConfirmDialog(null);
      }
    }}
  >
    <div
      className="confirm-modal"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <div className="confirm-icon">
        <Trash2 size={23} />
      </div>

      <h3 id="confirm-title">
        {confirmDialog.title}
      </h3>

      <p>{confirmDialog.message}</p>

      <div className="confirm-actions">
        <button
          className="confirm-cancel"
          disabled={deleting}
          onClick={() => setConfirmDialog(null)}
        >
          Cancel
        </button>

        <button
          className="confirm-delete"
          disabled={deleting}
          onClick={handleConfirmDelete}
        >
          {deleting ? "Deleting..." : "Yes, delete"}
        </button>
      </div>
    </div>
  </div>
)}
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <h3>
                {modal.type === "move"
                  ? "Move task"
                  : editingId
                    ? "Edit task"
                    : "Add a task"}
              </h3>
              <button className="icon-button" onClick={() => setModal(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={modal.type === "move" ? moveTask : addOrUpdate}>
              {modal.type !== "move" && (
                <label>
                  Task title
                  <input
                    autoFocus
                    maxLength={180}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="What needs to get done?"
                    required
                  />
                </label>
              )}
              <label>
                {modal.type === "move"
                  ? "Choose a quadrant"
                  : "Priority quadrant"}
                <select
                  value={targetQuadrant}
                  onChange={(e) => setTargetQuadrant(e.target.value)}
                >
                  {QUADRANTS.map((q) => (
                    <option value={q.id} key={q.id}>
                      {q.title} — {q.subtitle}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="primary full"
                disabled={modal.type !== "move" && !draft.trim()}
              >
                {modal.type === "move"
                  ? "Move task"
                  : editingId
                    ? "Save changes"
                    : "Add task"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
