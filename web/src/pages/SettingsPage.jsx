import React, {useState} from 'react'
import * as api from '../services/api'
import { BigButton } from '../App'

export default function SettingsPage({user, households, onHouseholdCreate}) {
  const [householdName, setHouseholdName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null);

  async function handleCreateHousehold() {
    if (!householdName.trim()) {
      setError('Please enter a household name');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const h = await api.createHousehold(user.id, householdName);
      setCreated(h);
      setHouseholdName('');
      onHouseholdCreate(h);
    } catch(err) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Settings</h2>

      <div className="bg-white rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-2">👤 User Info</h3>
        <p className="text-gray-700"><strong>Email:</strong> {user.email}</p>
        <p className="text-gray-700"><strong>Name:</strong> {user.name || 'Not set'}</p>
      </div>

      <div className="bg-white rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-3">🏠 Create Household</h3>
        <p className="text-sm text-gray-600 mb-3">A household groups family members and tracks shared tasks (rent, insurance, etc.)</p>
        <input
          type="text"
          value={householdName}
          onChange={(e) => setHouseholdName(e.target.value)}
          placeholder="e.g., Smith Family"
          className="w-full p-3 border-2 border-gray-300 rounded text-lg mb-3"
          disabled={loading}
        />
        <BigButton onClick={handleCreateHousehold} variant="primary">
          {loading ? 'Creating...' : 'Create Household'}
        </BigButton>
      </div>

      {error && <div className="p-3 bg-red-100 text-red-800 rounded">{error}</div>}

      {created && (
        <div className="p-3 bg-green-100 text-green-800 rounded">
          <p className="font-semibold">✅ Household created: {created.name}</p>
        </div>
      )}

      {households && households.filter(h => h).length > 0 && (
        <div className="bg-white rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-2">Your Households</h3>
          {households.filter(h => h).map(h => (
            <div key={h.id} className="p-2 bg-gray-100 rounded mb-2">
              <p className="font-semibold">{h.name}</p>
            </div>
          ))}
        </div>
      )}

      <div className="text-sm text-gray-600 space-y-2 mt-4 bg-blue-50 p-3 rounded">
        <p><strong>💡 Tips:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Upload school forms, rent notices, medical bills</li>
          <li>App extracts dates and creates automatic reminders</li>
          <li>Works offline—syncs when you're back online</li>
          <li>All data stays on your device (local-first)</li>
        </ul>
      </div>
    </div>
  );
}
