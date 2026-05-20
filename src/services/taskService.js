import { query } from '../db/client.js';

export async function createTask(userId, input) {
  const result = await query(
    `INSERT INTO tasks (user_id, title, description, priority, due_date)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, input.title, input.description || null, input.priority, input.dueDate || null]
  );
  return result.rows[0];
}

export async function listTasksByUser(userId) {
  const result = await query(
    `SELECT * FROM tasks WHERE user_id = $1 ORDER BY due_date NULLS LAST, priority DESC, created_at DESC`,
    [userId]
  );
  return result.rows;
}

export async function updateTask(userId, taskId, patch) {
  const result = await query(
    `UPDATE tasks
     SET title = COALESCE($3, title),
         description = COALESCE($4, description),
         priority = COALESCE($5, priority),
         due_date = COALESCE($6, due_date),
         completed = COALESCE($7, completed),
         updated_at = now()
     WHERE id = $1 AND user_id = $2
     RETURNING *`,
    [taskId, userId, patch.title, patch.description, patch.priority, patch.dueDate, patch.completed]
  );
  return result.rows[0] || null;
}

export async function deleteTask(userId, taskId) {
  const result = await query('DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id', [taskId, userId]);
  return result.rowCount > 0;
}
