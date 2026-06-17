const express = require('express');
const router = express.Router();
const { createHousehold, addMember } = require('../models');

router.post('/', async (req, res) => {
  const { owner_id, name } = req.body;
  if (!owner_id || !name) return res.status(400).json({ error: 'owner_id and name required' });
  const h = await createHousehold(owner_id, name);
  res.json(h);
});

router.post('/:id/members', async (req, res) => {
  const householdId = req.params.id;
  const { name, dob } = req.body;
  const m = await addMember(householdId, name, dob);
  res.json(m);
});

module.exports = router;
