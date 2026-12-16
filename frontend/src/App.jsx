import React from 'react';
import { useAuth } from './hooks/useAuth.js';
import { useTasks } from './hooks/useTasks.js';
import LoginForm from './components/LoginForm.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import StatusFilter from './components/StatusFilter.jsx';
import Pagination from './components/Pagination.jsx';

function initialsFor(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function App() {
  const { token, user, isAuthenticated, login, logout, loginError, isLoggingIn } = useAuth();
  const {
    tasks,
    pagination,
    totalPages,
    page,
    setPage,
    statusFilter,
    setStatusFilter,
    isLoading,
    error,
    createTask,
    updateStatus,
    deleteTask,
  } = useTasks(token);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark">TM</span>
            <span>Task Management</span>
          </div>

          {isAuthenticated ? (
            <div className="session-chip">
              <span className="avatar">{initialsFor(user.fullName)}</span>
              <div className="session-meta">
                <strong>{user.fullName}</strong>
                <span className="hint">user #{user.id}</span>
              </div>
              <button type="button" className="ghost" onClick={logout}>
                Sign out
              </button>
            </div>
          ) : (
            <span className="hint">Not signed in</span>
          )}
        </div>
      </header>

      <main className="layout">
        <section className="content">
          <div className="toolbar card">
            <StatusFilter value={statusFilter} onChange={setStatusFilter} />
            <span className="total-chip">{pagination.total} task{pagination.total === 1 ? '' : 's'}</span>
          </div>

          <TaskList
            tasks={tasks}
            isLoading={isLoading}
            error={error}
            onStatusChange={updateStatus}
            onDelete={(id) => deleteTask(id).catch(() => {})}
            readOnly={!isAuthenticated}
          />

          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </section>

        <aside className="sidebar">
          {isAuthenticated ? (
            <TaskForm onCreate={createTask} />
          ) : (
            <LoginForm onLogin={login} error={loginError} isLoading={isLoggingIn} />
          )}
        </aside>
      </main>
    </div>
  );
}
