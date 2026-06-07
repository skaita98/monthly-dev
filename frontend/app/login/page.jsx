'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '../../lib/api';
import { setToken } from '../../lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await authApi.login(form.email, form.password);
      setToken(data.token);
      router.replace('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center space-y-2">
          <div className="text-5xl mb-4">🌙</div>
          <h1 className="font-heading text-4xl text-gold-500 font-semibold">June Challenge</h1>
          <p className="text-gray-400 text-sm font-body">30 days of intentional living</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-dark-800 rounded-2xl p-6 border border-dark-600 space-y-4">
            <div className="space-y-2">
              <label className="text-xs text-gray-400 font-body uppercase tracking-wider">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
                placeholder="you@example.com"
                className="w-full bg-dark-700 border border-dark-500 rounded-xl px-4 py-3
                  text-sm text-gray-200 placeholder-gray-600 focus:outline-none
                  focus:border-gold-500/60 transition-colors font-body"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs text-gray-400 font-body uppercase tracking-wider">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
                placeholder="••••••••"
                className="w-full bg-dark-700 border border-dark-500 rounded-xl px-4 py-3
                  text-sm text-gray-200 placeholder-gray-600 focus:outline-none
                  focus:border-gold-500/60 transition-colors font-body"
              />
            </div>

            {error && (
              <div className="bg-red-900/30 border border-red-500/30 rounded-xl px-4 py-3">
                <p className="text-red-400 text-sm font-body">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gold-500 hover:bg-gold-400 disabled:opacity-50
                text-dark-900 font-semibold py-3 rounded-xl transition-all duration-200
                font-body text-sm active:scale-95"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-dark-900 border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </div>
        </form>

        <p className="text-center text-sm text-gray-500 font-body">
          No account?{' '}
          <Link href="/register" className="text-gold-500 hover:text-gold-400 transition-colors">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
