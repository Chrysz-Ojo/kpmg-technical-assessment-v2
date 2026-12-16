import { useAuth } from './hooks/useAuth.js';
import { useTasks } from './hooks/useTasks.js';
import LoginForm from './components/LoginForm.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import StatusFilter from './components/StatusFilter.jsx';
import Pagination from './components/Pagination.jsx';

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
    <div className="app">
      <header>
        <h1>Task Management Assessment</h1>
        {isAuthenticated && (
          <div className="session-info">
            <span>
              Signed in as <strong>{user.fullName}</strong> (user #{user.id})
            </span>
            <button type="button" onClick={logout}>
              Sign out
            </button>
          </div>
        )}
      </header>

      {!isAuthenticated && <LoginForm onLogin={login} error={loginError} isLoading={isLoggingIn} />}

      <main>
        <section className="toolbar">
          <StatusFilter value={statusFilter} onChange={setStatusFilter} />
          <span className="hint">{pagination.total} task(s) total</span>
        </section>

        <TaskList
          tasks={tasks}
          isLoading={isLoading}
          error={error}
          onStatusChange={updateStatus}
          onDelete={(id) => deleteTask(id).catch(() => {})}
          readOnly={!isAuthenticated}
        />

        <Pagination page={page} totalPages={totalPages} onChange={setPage} />

        {isAuthenticated ? (
          <TaskForm onCreate={createTask} />
        ) : (
          <p className="hint">Sign in to create tasks or change their status.</p>
        )}
      </main>
    </div>
  );
}
