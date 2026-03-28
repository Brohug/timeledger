const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { timeEntrySchema } = require('../schemas/timeEntry.schemas');

const router = express.Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT te.*, c.name AS client_name, p.name AS project_name, t.name AS task_name
       FROM time_entries te
       JOIN clients c ON te.client_id = c.id
       JOIN projects p ON te.project_id = p.id
       JOIN tasks t ON te.task_id = t.id
       WHERE te.user_id = ?
       ORDER BY te.entry_date DESC, te.created_at DESC`,
      [req.user.id]
    );

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, validate(timeEntrySchema), async (req, res, next) => {
  try {
    const {
      client_id,
      project_id,
      task_id,
      entry_date,
      start_time,
      end_time,
      duration_minutes,
      notes,
      billable
    } = req.validatedBody;

    const [clientRows] = await pool.execute(
      'SELECT id FROM clients WHERE id = ? AND user_id = ?',
      [client_id, req.user.id]
    );

    if (clientRows.length === 0) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const [projectRows] = await pool.execute(
      'SELECT id, client_id FROM projects WHERE id = ? AND user_id = ?',
      [project_id, req.user.id]
    );

    if (projectRows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (projectRows[0].client_id !== client_id) {
      return res.status(400).json({ message: 'Project does not belong to the selected client' });
    }

    const [taskRows] = await pool.execute(
      'SELECT id, project_id, billable FROM tasks WHERE id = ? AND user_id = ?',
      [task_id, req.user.id]
    );

    if (taskRows.length === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (taskRows[0].project_id !== project_id) {
      return res.status(400).json({ message: 'Task does not belong to the selected project' });
    }

    const [result] = await pool.execute(
      `INSERT INTO time_entries
       (user_id, client_id, project_id, task_id, entry_date, start_time, end_time, duration_minutes, notes, billable)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        client_id,
        project_id,
        task_id,
        entry_date,
        start_time || null,
        end_time || null,
        duration_minutes,
        notes || null,
        billable ?? taskRows[0].billable
      ]
    );

    res.status(201).json({
      message: 'Time entry created successfully',
      timeEntryId: result.insertId
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, validate(timeEntrySchema), async (req, res, next) => {
  try {
    const {
      client_id,
      project_id,
      task_id,
      entry_date,
      start_time,
      end_time,
      duration_minutes,
      notes,
      billable
    } = req.validatedBody;

    const [clientRows] = await pool.execute(
      'SELECT id FROM clients WHERE id = ? AND user_id = ?',
      [client_id, req.user.id]
    );

    if (clientRows.length === 0) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const [projectRows] = await pool.execute(
      'SELECT id, client_id FROM projects WHERE id = ? AND user_id = ?',
      [project_id, req.user.id]
    );

    if (projectRows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (projectRows[0].client_id !== client_id) {
      return res.status(400).json({ message: 'Project does not belong to the selected client' });
    }

    const [taskRows] = await pool.execute(
      'SELECT id, project_id FROM tasks WHERE id = ? AND user_id = ?',
      [task_id, req.user.id]
    );

    if (taskRows.length === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (taskRows[0].project_id !== project_id) {
      return res.status(400).json({ message: 'Task does not belong to the selected project' });
    }

    const [result] = await pool.execute(
      `UPDATE time_entries
       SET client_id = ?, project_id = ?, task_id = ?, entry_date = ?, start_time = ?, end_time = ?, duration_minutes = ?, notes = ?, billable = ?
       WHERE id = ? AND user_id = ?`,
      [
        client_id,
        project_id,
        task_id,
        entry_date,
        start_time || null,
        end_time || null,
        duration_minutes,
        notes || null,
        billable ?? true,
        req.params.id,
        req.user.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Time entry not found' });
    }

    res.json({ message: 'Time entry updated successfully' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM time_entries WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Time entry not found' });
    }

    res.json({ message: 'Time entry deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;