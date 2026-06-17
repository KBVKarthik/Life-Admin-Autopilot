import React, {useState} from 'react'
import * as api from '../services/api'
import { BigButton } from '../App'

export default function LoginPage({onLogin}) {
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('password');
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = isRegister
        ? await api.register(email, password, name)
        : await api.login(email, password);
      onLogin(result.user);
    } catch(err) {
      setError(err.response?.data?.error || err.message);
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-100">
      <div className="w-full max-w-sm bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold text-center mb-2">Life Admin Autopilot</h1>
        <p className="text-center text-gray-600 mb-6">Track your household tasks</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-lg font-semibold mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 border-2 border-gray-300 rounded text-lg"
                placeholder="Your name"
              />
            </div>
          )}
          <div>
            <label className="block text-lg font-semibold mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 border-2 border-gray-300 rounded text-lg"
              placeholder="example@email.com"
            />
          </div>
          <div>
            <label className="block text-lg font-semibold mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 border-2 border-gray-300 rounded text-lg"
              placeholder="••••••••"
            />
          </div>
          {error && <div className="p-3 bg-red-100 text-red-800 rounded">{error}</div>}
          <BigButton variant="primary">{loading ? 'Loading...' : (isRegister ? 'Register' : 'Login')}</BigButton>
        </form>

        <button
          onClick={() => setIsRegister(!isRegister)}
          className="mt-4 w-full text-center text-blue-600 underline"
        >
          {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
        </button>

        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm">
          <p className="font-semibold mb-1">Demo credentials:</p>
          <p>Email: test@example.com</p>
          <p>Password: password</p>
        </div>
      </div>
    </div>
  );
}
