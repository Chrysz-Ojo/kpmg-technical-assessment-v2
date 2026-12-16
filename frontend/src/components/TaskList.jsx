import TaskItem from './TaskItem.jsx';

export default function TaskList({ tasks, isLoading, error, onStatusChange, onDelete, readOnly }) {
  if (isLoading) {
    return <p className="hint">Loading tasks…</p>;
  }

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (tasks.length === 0) {
    return <p className="hint">No tasks match the current filter.</p>;
  }

  return (
    <table className="task-table">
      <thead>
        <tr>
          <th>Title</th>
          <th>Priority</th>
          <th>Status</th>
          <th>Assigned to</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onStatusChange={onStatusChange}
            onDelete={onDelete}
            readOnly={readOnly}
          />
        ))}
      </tbody>
    </table>
  );
}
