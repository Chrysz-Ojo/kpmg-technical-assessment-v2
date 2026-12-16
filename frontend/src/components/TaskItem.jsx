const STATUS_OPTIONS = ['pending', 'in_progress', 'completed'];

export default function TaskItem({ task, onStatusChange, onDelete, readOnly }) {
  return (
    <tr>
      <td>{task.title}</td>
      <td>
        <span className={`badge priority-${task.priority}`}>{task.priority}</span>
      </td>
      <td>
        <select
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
      <td>
        <button type="button" className="danger" disabled={readOnly} onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </td>
    </tr>
  );
}
