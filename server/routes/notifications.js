const express = require('express');
const router = express.Router();
const { db, allAsync, runAsync } = require('../db');
const { sendEmail } = require('../services/emailStub');

router.post('/create', async (req, res) => {
  const { user_id, task_id, kind, message } = req.body;
  if (!user_id || !task_id || !kind) return res.status(400).json({ error: 'Missing fields' });
  try {
    const res_create = await runAsync(
      db(),
      'INSERT INTO notifications (user_id, task_id, kind, message) VALUES (?,?,?,?)',
      [user_id, task_id, kind, message]
    );
    res.json({ id: res_create.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/send-email/:taskId', async (req, res) => {
  const { taskId } = req.params;
  const { email, subject, body } = req.body;
  if (!email || !subject || !body) return res.status(400).json({ error: 'Missing email fields' });
  try {
    await sendEmail(email, subject, body);
    await runAsync(db(), 'UPDATE notifications SET sent = 1 WHERE task_id = ?', [taskId]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/pending', async (req, res) => {
  try {
    const notifs = await allAsync(
      db(),
      'SELECT n.*, t.title, t.due_date, u.email FROM notifications n JOIN tasks t ON n.task_id=t.id JOIN users u ON n.user_id=u.id WHERE n.sent=0'
    );
    res.json(notifs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
