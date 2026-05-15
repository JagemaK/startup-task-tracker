'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    console.log('🧹 COMPLETE CLEANUP - Clearing all storage...');
    
    try {
      localStorage.clear();
      sessionStorage.clear();
      console.log('✅ Local & Session storage cleared');
    } catch (e) {
      console.log('⚠️ Storage clear error:', e);
    }

    async function clearSession() {
      try {
        await supabase.auth.signOut();
        console.log('✅ Supabase session signed out');
      } catch (err) {
        console.log('⚠️ Sign out error (normal if no session):', err);
      }
    }
    clearSession();
  }, [supabase]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    console.log('🚀 Attempting email/password login...');
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      console.log('📧 Email:', email);
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      console.log('📝 Sign in response:', { data, error: signInError });

      if (signInError) {
        console.error('❌ Sign in error:', signInError);
        throw signInError;
      }

      console.log('✅ Login successful!');
      router.push('/');
      router.refresh();
    } catch (error: any) {
      console.error('💥 Login failed:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('🚀 Attempting email/password sign up...');
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      console.log('📧 Email:', email);
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      console.log('📝 Sign up response:', { data, error: signUpError });

      if (signUpError) {
        console.error('❌ Sign up error:', signUpError);
        throw signUpError;
      }

      console.log('✅ Sign up successful!');
      if (data.user) {
        setMessage('Account created successfully! Redirecting...');
        setTimeout(() => {
          router.push('/');
          router.refresh();
        }, 1500);
      } else {
        setMessage('Check your email for the confirmation link!');
      }
    } catch (error: any) {
      console.error('💥 Sign up failed:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });

      if (error) throw error;
      setMessage('Password reset email sent! Check your inbox.');
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Startup Tracker
          </h1>
          <p className="mt-3 text-lg text-gray-700">Sign in to your account</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-300 p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-400 rounded-lg text-red-800 font-medium">
              ⚠️ {error}
            </div>
          )}
          {message && (
            <div className="mb-6 p-4 bg-green-50 border-2 border-green-500 rounded-lg text-green-800 font-medium">
              ✅ {message}
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-base font-semibold text-gray-900 mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-4 text-base text-gray-900 border-2 border-gray-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-600 transition-all placeholder-gray-500"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-base font-semibold text-gray-900 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-4 text-base text-gray-900 border-2 border-gray-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-600 transition-all placeholder-gray-500"
                placeholder="••••••••"
                required
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleLogin}
                disabled={loading}
                className="flex-1 px-8 py-4 bg-blue-700 text-white font-semibold text-lg rounded-xl hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              >
                {loading ? 'Loading...' : 'Sign In'}
              </button>
              <button
                onClick={handleSignUp}
                disabled={loading}
                className="flex-1 px-8 py-4 bg-gray-700 text-white font-semibold text-lg rounded-xl hover:bg-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              >
                Sign Up
              </button>
            </div>
          </div>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={handleResetPassword}
              disabled={loading}
              className="text-base font-semibold text-blue-700 hover:text-blue-800 underline transition-colors disabled:opacity-50"
            >
              Forgot your password?
            </button>
          </div>
        </div>

        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="text-yellow-700 mt-1 flex-shrink-0">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-yellow-900 mb-2">Important Setup Notes:</h3>
              <p className="text-yellow-800 mb-3">
                Make sure <strong>Email authentication</strong> is enabled in your Supabase project:
              </p>
              <ol className="text-yellow-800 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="font-semibold">1.</span>
                  <span>Go to <a href="https://supabase.com/dashboard" target="_blank" className="underline font-semibold hover:text-yellow-900">Supabase Dashboard</a></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold">2.</span>
                  <span>Select your project</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold">3.</span>
                  <span>Navigate to <strong>Authentication → Providers</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold">4.</span>
                  <span>Enable the <strong>Email</strong> provider</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
