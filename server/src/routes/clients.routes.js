const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { clientSchema } = require('../schemas/client.schemas');

const router = express.Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM clients WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, validate(clientSchema), async (req, res, next) => {
  try {
    const { name, email, company_name, hourly_rate } = req.validatedBody;

    const [result] = await pool.execute(
      'INSERT INTO clients (user_id, name, email, company_name, hourly_rate) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, name, email || null, company_name || null, hourly_rate]
    );

    res.status(201).json({
      message: 'Client created successfully',
      clientId: result.insertId
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, validate(clientSchema), async (req, res, next) => {
  try {
    const { name, email, company_name, hourly_rate } = req.validatedBody;

    const [result] = await pool.execute(
      `UPDATE clients
       SET name = ?, email = ?, company_name = ?, hourly_rate = ?
       WHERE id = ? AND user_id = ?`,
      [name, email || null, company_name || null, hourly_rate, req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Client not found' });
    }

    res.json({ message: 'Client updated successfully' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM clients WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Client not found' });
    }

    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;