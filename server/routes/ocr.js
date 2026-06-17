const express = require('express');
const router = express.Router();
const parsing = require('../services/parse');

router.post('/extract', async (req, res) => {
  const { base64 } = req.body;
  if (!base64) return res.status(400).json({ error: 'base64 required' });
  const result = await parsing.extractFromBase64(base64);
  res.json(result);
});

module.exports = router;
