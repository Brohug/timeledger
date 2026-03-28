const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { taskSchema } = require('../schemas/task.schemas');

const router = express.Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT t.*, p.name AS project_name
       FROM tasks t
       JOIN projects p ON t.project_id = p.id
       WHERE t.user_id = ?
       ORDER BY t.created_at DESC`,
      [req.user.id]
    );

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, validate(taskSchema), async (req, res, next) => {
  try {
    const { project_id, name, description, billable, hourly_rate } = req.validatedBody;

    const [projectRows] = await pool.execute(
      'SELECT id FROM projects WHERE id = ? AND user_id = ?',
      [project_id, req.user.id]
    );

    if (projectRows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const [result] = await pool.execute(
      `INSERT INTO tasks (user_id, project_id, name, description, billable, hourly_rate)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        project_id,
        name,
        description || null,
        billable ?? true,
        hourly_rate ?? null
      ]
    );

    res.status(201).json({
      message: 'Task created successfully',
      taskId: result.insertId
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, validate(taskSchema), async (req, res, next) => {
  try {
    const { project_id, name, description, billable, hourly_rate } = req.validatedBody;

    const [projectRows] = await pool.execute(
      'SELECT id FROM projects WHERE id = ? AND user_id = ?',
      [project_id, req.user.id]
    );

    if (projectRows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const [result] = await pool.execute(
      `UPDATE tasks
       SET project_id = ?, name = ?, description = ?, billable = ?, hourly_rate = ?
       WHERE id = ? AND user_id = ?`,
      [
        project_id,
        name,
        description || null,
        billable ?? true,
        hourly_rate ?? null,
        req.params.id,
        req.user.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task updated successfully' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM tasks WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;