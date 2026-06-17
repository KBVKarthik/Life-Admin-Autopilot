const express = require('express');
const router = express.Router();
const { createTask, listUpcomingTasks } = require('../models');
const priority = require('../services/priority');

router.post('/', async (req, res) => {
  const { household_id, title, description, due_date, amount, metadata } = req.body;
  const score = priority.score({ due_date, amount, metadata });
  const t = await createTask(household_id, title, description, due_date, amount, score, metadata);
  res.json(t);
});

router.get('/household/:id', async (req, res) => {
  const tasks = await listUpcomingTasks(req.params.id);
  res.json(tasks);
});

module.exports = router;
