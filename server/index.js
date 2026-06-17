const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./db');
const authRoutes = require('./routes/auth');
const householdRoutes = require('./routes/household');
const uploadRoutes = require('./routes/uploads');
const taskRoutes = require('./routes/tasks');
const ocrRoutes = require('./routes/ocr');
const notificationRoutes = require('./routes/notifications');
const { startReminderJobs } = require('./services/reminders');

const PORT = process.env.PORT || 4000;

async function main() {
  await initDb();
  const app = express();
  app.use(cors());
  app.use(bodyParser.json({ limit: '10mb' }));

  app.use('/api/auth', authRoutes);
  app.use('/api/households', householdRoutes);
  app.use('/api/uploads', uploadRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api/ocr', ocrRoutes);
  app.use('/api/notifications', notificationRoutes);

  app.get('/api/health', (req, res) => res.json({ ok: true }));

  app.listen(PORT, () => {
    console.log('Server listening on', PORT);
    startReminderJobs();
  });
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
