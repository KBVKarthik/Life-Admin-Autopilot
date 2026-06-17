const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');
const Tesseract = require('tesseract.js');

async function extractFromFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  let text = '';
  if (ext === '.pdf') {
    const data = fs.readFileSync(filePath);
    const res = await pdf(data);
    text = res.text;
  } else {
    const res = await Tesseract.recognize(filePath, 'eng');
    text = res.data.text;
  }
  // naive extraction for dates, amounts, names
  const extracted = { text };
  const dates = text.match(/\b\d{4}-\d{2}-\d{2}\b/g) || [];
  const amounts = text.match(/\$?\d+[\.,]?\d*/g) || [];
  extracted.dates = dates;
  extracted.amounts = amounts;
  return extracted;
}

async function extractFromBase64(b64) {
  const buf = Buffer.from(b64, 'base64');
  const tmp = path.join(__dirname, '..', 'tmp', 'upload-' + Date.now() + '.png');
  fs.writeFileSync(tmp, buf);
  return await extractFromFile(tmp);
}

module.exports = { extractFromFile, extractFromBase64 };
