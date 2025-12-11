// pages/login.jsx
import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message || 'Login failed');
      return;
    }

    setSuccess('Logged in! Redirecting…');
    window.location.href = '/dashboard';
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-[#050505] border border-[#111111] rounded-2xl p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-6">
          <img
            src="/images/whale-logo.png"
            alt="CryptoShark"
            className="h-16 mb-3"
          />
          <h1 className="text-2xl font-bold text-gold">CryptoShark Portal</h1>
          <p className="text-xs text-gray-400 mt-1">
            Log in to view your deposits and profits.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Email</label>
            <input
              type="email"
              required
              className="w-full px-3 py-2 rounded-md bg-black border border-gray-700 text-sm focus:outline-none focus:border-gold"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Password</label>
            <input
              type="password"
              required
              className="w-full px-3 py-2 rounded-md bg-black border border-gray-700 text-sm focus:outline-none focus:border-gold"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="text-xs text-red-400 bg-red-900/20 border border-red-700 rounded-md px-3 py-2">
              {error}
            </div>
          )}
          {success && (
            <div className="text-xs text-green-400 bg-green-900/20 border border-green-700 rounded-md px-3 py-2">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 mt-2 btn-gold rounded-md text-black font-semibold disabled:opacity-60"
          >
            {loading ? 'Logging in…' : 'Login'}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-gray-400">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-gold hover:underline">
            Create one
          </Link>
        </div>
      </div>
    </div>
  );
}
