import React from 'react';
import TaskItem from './TaskItem.jsx';

export default function TaskList({ tasks, isLoading, error, onStatusChange, onDelete, readOnly }) {
  if (isLoading) {
    return (
      <div className="state-box card">
        <div className="spinner" aria-hidden="true" />
        <p>Loading tasks…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box card state-error">
        <span className="state-icon">⚠</span>
        <p>{error}</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="state-box card">
        <span className="state-icon">🗒</span>
        <p>No tasks match the current filter.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap card">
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
    </div>
  );
}
