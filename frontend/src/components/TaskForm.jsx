import React, { useState } from 'react';

const emptyForm = { title: '', description: '', priority: 'medium', assignedTo: '' };

export default function TaskForm({ onCreate }) {
  const [form, setForm] = useState(emptyForm);
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await onCreate({
        title: form.title,
        description: form.description || undefined,
        priority: form.priority,
        assignedTo: form.assignedTo ? Number(form.assignedTo) : undefined,
      });
      setForm(emptyForm);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="card task-form" onSubmit={handleSubmit}>
      <h2>New task</h2>
      <label>
        Title
        <input value={form.title} onChange={handleChange('title')} required maxLength={200} />
      </label>
      <label>
        Description
        <textarea value={form.description} onChange={handleChange('description')} maxLength={500} rows={2} />
      </label>
      <div className="form-row">
        <label>
          Priority
          <select value={form.priority} onChange={handleChange('priority')}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        <label>
          Assign to (user ID)
          <input type="number" min="1" value={form.assignedTo} onChange={handleChange('assignedTo')} placeholder="optional" />
        </label>
      </div>
      {submitError && <p className="error-text">{submitError}</p>}
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating…' : 'Create task'}
      </button>
    </form>
  );
}
