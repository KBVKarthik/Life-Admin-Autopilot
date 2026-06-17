import React, {useState} from 'react'
import * as api from '../services/api'
import { BigButton } from '../App'

export default function UploadPage({user, household}) {
  const [fileInput, setFileInput] = useState('');
  const [textInput, setTextInput] = useState('');
  const [extractedData, setExtractedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!household) {
    return (
      <div className="p-4 bg-blue-100 text-blue-800 rounded text-center">
        <p className="font-semibold">No household selected</p>
        <p className="text-sm">Go to Settings to create a household first</p>
      </div>
    );
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const result = await api.uploadFile(household.id, user.id, file);
      setExtractedData(result.doc);
      setFileInput('');
    } catch(err) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function handleTextUpload() {
    if (!textInput.trim()) {
      setError('Please enter some text');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const result = await api.uploadText(household.id, user.id, textInput);
      setExtractedData(result.doc);
      setTextInput('');
    } catch(err) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Upload Document</h2>

      <div className="bg-white rounded-lg p-4 border-2 border-gray-300">
        <label className="block text-lg font-semibold mb-2">📄 Upload PDF or Image</label>
        <input
          type="file"
          onChange={handleFileChange}
          accept=".pdf,.jpg,.jpeg,.png,.gif"
          className="w-full p-2 border rounded text-sm"
          disabled={loading}
        />
      </div>

      <div className="bg-white rounded-lg p-4">
        <label className="block text-lg font-semibold mb-2">✏️ Or write notes</label>
        <textarea
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          className="w-full p-3 border-2 border-gray-300 rounded text-base font-mono"
          rows={4}
          placeholder="e.g., Rent due July 1st, $800"
          disabled={loading}
        />
        <BigButton onClick={handleTextUpload} variant="primary">
          {loading ? 'Processing...' : 'Submit Notes'}
        </BigButton>
      </div>

      {error && <div className="p-3 bg-red-100 text-red-800 rounded">{error}</div>}

      {extractedData && (
        <div className="p-4 bg-green-100 border border-green-300 rounded">
          <h3 className="font-semibold text-green-800 mb-2">✅ Uploaded successfully</h3>
          <p className="text-sm text-gray-700">Text and dates have been extracted. A new task has been created.</p>
        </div>
      )}

      <div className="text-sm text-gray-600 space-y-1 mt-4">
        <p><strong>We extract:</strong></p>
        <ul className="list-disc list-inside">
          <li>Dates (YYYY-MM-DD format)</li>
          <li>Dollar amounts</li>
          <li>Action items</li>
        </ul>
      </div>
    </div>
  );
}
