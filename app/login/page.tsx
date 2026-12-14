'use client';

import { useState } from 'react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (res.ok) {
      window.location.href = '/';
      return;
    }
    const data = await res.json().catch(() => ({}));
    setError(data.error || 'Sign-in failed.');
    setBusy(false);
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <form onSubmit={submit} className="w-80 space-y-3 rounded border border-navy-700 bg-navy-900 p-6">
        <div className="text-teal-400 font-bold text-lg">Simphony BI</div>
        <input
          className="w-full rounded bg-navy-800 border border-navy-700 px-3 py-2 text-sm"
          placeholder="Username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className="w-full rounded bg-navy-800 border border-navy-700 px-3 py-2 text-sm"
          placeholder="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <div className="text-sm text-red-400">{error}</div>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded bg-teal-600 py-2 text-sm text-white disabled:opacity-50"
        >
          Sign in
        </button>
      </form>
    </div>
  );
}
