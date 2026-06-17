const { db, allAsync, runAsync } = require('../db');
const { sendEmail } = require('./emailStub');

async function checkAndCreateReminders() {
  try {
    // Find all active tasks due in next 3 days
    const tasks = await allAsync(
      db(),
      `SELECT t.*, h.id as household_id FROM tasks t 
       JOIN households h ON t.household_id = h.id 
       WHERE t.completed = 0 
       AND t.due_date >= DATE('now') 
       AND t.due_date <= DATE('now', '+3 days')`
    );

    for (const task of tasks) {
      // Check if notification already exists for this task
      const existing = await allAsync(
        db(),
        'SELECT id FROM notifications WHERE task_id = ?',
        [task.id]
      );

      if (existing.length === 0) {
        // Get household owner to get their email
        const owner = await allAsync(
          db(),
          `SELECT u.id, u.email FROM users u 
           JOIN households h ON h.owner_id = u.id 
           WHERE h.id = ?`,
          [task.household_id]
        );

        if (owner.length > 0) {
          const user = owner[0];
          // Create notification
          await runAsync(
            db(),
            'INSERT INTO notifications (user_id, task_id, kind, message) VALUES (?,?,?,?)',
            [user.id, task.id, 'reminder', `Reminder: ${task.title} is due ${task.due_date}`]
          );

          // Send email (stubbed, logs to console)
          const daysUntil = Math.ceil((new Date(task.due_date) - new Date()) / (1000 * 60 * 60 * 24));
          const subject = `Reminder: ${task.title}`;
          const body = `
            Your task "${task.title}" is due in ${daysUntil} days (${task.due_date}).
            ${task.description ? `Description: ${task.description}` : ''}
            ${task.amount ? `Amount: $${task.amount}` : ''}
            
            Log in to Life Admin Autopilot to mark it complete.
          `;
          await sendEmail(user.email, subject, body);
        }
      }
    }
  } catch (err) {
    console.error('Reminder job error:', err);
  }
}

function startReminderJobs() {
  // Run every hour
  setInterval(checkAndCreateReminders, 60 * 60 * 1000);
  // Also run on startup
  checkAndCreateReminders().catch(console.error);
  console.log('Reminder job started (runs every hour)');
}

module.exports = { startReminderJobs, checkAndCreateReminders };
