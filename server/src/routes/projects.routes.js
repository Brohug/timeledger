const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { projectSchema } = require('../schemas/project.schemas');

const router = express.Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS client_name
       FROM projects p
       JOIN clients c ON p.client_id = c.id
       WHERE p.user_id = ?
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, validate(projectSchema), async (req, res, next) => {
  try {
    const { client_id, name, description, status } = req.validatedBody;

    const [clientRows] = await pool.execute(
      'SELECT id FROM clients WHERE id = ? AND user_id = ?',
      [client_id, req.user.id]
    );

    if (clientRows.length === 0) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const [result] = await pool.execute(
      `INSERT INTO projects (user_id, client_id, name, description, status)
       VALUES (?, ?, ?, ?, ?)`,
      [req.user.id, client_id, name, description || null, status || 'active']
    );

    res.status(201).json({
      message: 'Project created successfully',
      projectId: result.insertId
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, validate(projectSchema), async (req, res, next) => {
  try {
    const { client_id, name, description, status } = req.validatedBody;

    const [clientRows] = await pool.execute(
      'SELECT id FROM clients WHERE id = ? AND user_id = ?',
      [client_id, req.user.id]
    );

    if (clientRows.length === 0) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const [result] = await pool.execute(
      `UPDATE projects
       SET client_id = ?, name = ?, description = ?, status = ?
       WHERE id = ? AND user_id = ?`,
      [client_id, name, description || null, status || 'active', req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({ message: 'Project updated successfully' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM projects WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;