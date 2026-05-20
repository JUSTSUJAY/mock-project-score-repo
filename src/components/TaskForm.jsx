import { useState } from 'react';
import { apiClient } from '../services/apiClient.js';

export function TaskForm({ token, onCreated }) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const task = await apiClient.createTask(token, { title, priority: 'medium' });
      setTitle('');
      onCreated(task);
    } catch (err) {
      setError(err.message || 'Could not create task');
    }
  }

  return <form onSubmit={submit}>
    <input value={title} onChange={event => setTitle(event.target.value)} placeholder="Task title" />
    <button>Create task</button>
    {error && <p role="alert">{error}</p>}
  </form>;
}
