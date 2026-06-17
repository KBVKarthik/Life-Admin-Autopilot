const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'tmp/' });
const { saveDocument } = require('../models');
const parsing = require('../services/parse');

router.post('/', upload.single('file'), async (req, res) => {
  const { household_id, uploader_id } = req.body;
  let text = req.body.text || null;
  let extracted = {};
  if (req.file) {
    const filePath = req.file.path;
    extracted = await parsing.extractFromFile(filePath);
    text = extracted.text;
  }
  const doc = await saveDocument(household_id, uploader_id, req.file ? req.file.originalname : 'note', text, extracted);
  res.json({ ok: true, doc });
});

module.exports = router;
