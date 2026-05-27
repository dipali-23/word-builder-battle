import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, AlertCircle, Loader2, Sparkles, Check } from 'lucide-react';
import { AVATAR_COLORS } from '../utils/constants';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('indigo');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Client-side validations
    if (!username.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('All fields are required.');
      return;
    }

    if (username.trim().length < 3 || username.trim().length > 15) {
      setErrorMsg('Username must be between 3 and 15 characters.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const result = await register(username, email, password, selectedAvatar);
    setSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.error);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6 px-4 py-4 animate-float-slow">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-semibold">
          <Sparkles size={14} className="animate-spin-slow" />
          Create Profile
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-white">Join the Clash</h1>
        <p className="text-slate-350 text-base">Register a player profile to begin competing</p>
      </div>

      <div className="glass-panel p-6 md:p-8 space-y-5">
        {errorMsg && (
          <div className="flex items-center gap-2 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm md:text-base">
            <AlertCircle size={18} className="flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Username */}
          <div className="space-y-2">
            <label className="text-sm font-extrabold uppercase tracking-wider text-slate-300 block">
              Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <User size={18} />
              </span>
              <input
                type="text"
                placeholder="e.g. WordSlinger"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''));
                  if (errorMsg) setErrorMsg('');
                }}
                maxLength={15}
                disabled={submitting}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-3 pl-11 pr-4 outline-none focus:border-brand-primary/80 transition-all text-base font-medium"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label className="text-sm font-extrabold uppercase tracking-wider text-slate-300 block">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Mail size={18} />
              </span>
              <input
                type="email"
                placeholder="e.g. player@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                disabled={submitting}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-3 pl-11 pr-4 outline-none focus:border-brand-primary/80 transition-all text-base font-medium"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label className="text-sm font-extrabold uppercase tracking-wider text-slate-300 block">
              Password (min 6 chars)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock size={18} />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                disabled={submitting}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-3 pl-11 pr-4 outline-none focus:border-brand-primary/80 transition-all text-base font-medium"
              />
            </div>
          </div>

          {/* Avatar Color Selection */}
          <div className="space-y-2">
            <label className="text-sm font-extrabold uppercase tracking-wider text-slate-300 block">
              Avatar Theme Color
            </label>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setSelectedAvatar(color.value)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${color.class} ${
                    selectedAvatar === color.value 
                      ? 'ring-4 ring-indigo-500/50 scale-110 shadow-lg' 
                      : 'hover:scale-105 opacity-80 hover:opacity-100'
                  }`}
                  title={color.name}
                >
                  {selectedAvatar === color.value && <Check size={16} />}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full relative bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 active:scale-[0.98] text-white py-4 px-4 rounded-xl font-extrabold text-base tracking-wide transition-all shadow-neon-primary flex items-center justify-center gap-2 mt-4"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Registering...</span>
              </>
            ) : (
              <span>Register Profile</span>
            )}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-900 mt-2">
          <p className="text-sm font-semibold text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 underline font-bold">
              Sign In Here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
