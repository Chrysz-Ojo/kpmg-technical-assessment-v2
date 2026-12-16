import React from 'react';

const STATUS_OPTIONS = ['pending', 'in_progress', 'completed'];

export default function TaskItem({ task, onStatusChange, onDelete, readOnly }) {
  return (
    <tr data-status={task.status}>
      <td className="title-cell">{task.title}</td>
      <td>
        <span className={`badge priority-${task.priority}`}>{task.priority}</span>
      </td>
      <td>
        <select
          className={`status-select status-${task.status}`}
          value={task.status}
          disabled={readOnly}
          onChange={(e) => onStatusChange(task.id, e.target.value)}
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status.replace('_', ' ')}
            </option>
          ))}
        </select>
      </td>
      <td>{task.assignedTo ?? '—'}</td>
      <td className="actions-cell">
        <button type="button" className="danger small" disabled={readOnly} onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </td>
    </tr>
  );
}
