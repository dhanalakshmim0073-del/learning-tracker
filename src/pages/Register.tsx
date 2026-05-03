import React, { useState } from 'react';
import GlassCard from '../components/GlassCard';
import { GraduationCap, User, Mail, Lock, ChevronRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { registerUser } from '../services/authService';

interface RegisterProps {
  onToggle: () => void;
  onRegister: () => void;
}

export default function Register({ onToggle, onRegister }: RegisterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validateForm = () => {
    // Basic Email Regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!name.trim()) return 'Name is required.';
    if (!emailRegex.test(email)) return 'Please enter a valid email address.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      await registerUser({
        name,
        email,
        password,
        role
      });
      
      setSuccess(true);
      // Wait a moment for the success animation before moving on
      setTimeout(() => {
        onRegister();
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-600 text-white shadow-xl shadow-green-100">
            <GraduationCap size={28} />
          </div>
          <h1 className="text-3xl font-black text-green-900">Create Account</h1>
          <p className="mt-1 font-bold text-slate-400">Join our growing rural community</p>
        </div>

        <GlassCard className="p-8 border-none shadow-2xl shadow-green-900/5 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {success ? (
              <motion.div 
                key="success"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-6 scale-110">
                  <CheckCircle2 size={48} />
                </div>
                <h2 className="text-2xl font-black text-slate-800">Welcome on Board!</h2>
                <p className="mt-2 font-bold text-slate-400 leading-relaxed">
                  Your account has been created successfully.<br/>Preparing your classroom...
                </p>
              </motion.div>
            ) : (
              <motion.form 
                key="form"
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleSubmit} 
                className="space-y-5"
              >
                <div className="flex gap-2 rounded-2xl bg-slate-100 p-1.5">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={cn(
                      "flex-1 rounded-xl py-2.5 text-xs font-black uppercase tracking-widest transition-all",
                      role === 'student' ? 'bg-white text-green-700 shadow-sm' : 'text-slate-400'
                    )}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={cn(
                      "flex-1 rounded-xl py-2.5 text-xs font-black uppercase tracking-widest transition-all",
                      role === 'teacher' ? 'bg-white text-green-700 shadow-sm' : 'text-slate-400'
                    )}
                  >
                    Teacher
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-green-600" size={18} />
                    <input
                      type="text"
                      required
                      value={name}
                      autoComplete="name"
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 py-3.5 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:border-green-300 focus:bg-white focus:shadow-lg focus:shadow-green-100"
                      placeholder="e.g., Ramesh Kumar"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-green-600" size={18} />
                    <input
                      type="email"
                      required
                      value={email}
                      autoComplete="email"
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 py-3.5 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:border-green-300 focus:bg-white focus:shadow-lg focus:shadow-green-100"
                      placeholder="you@school.org"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Password (min 6 chars)</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-green-600" size={18} />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      autoComplete="new-password"
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 py-3.5 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:border-green-300 focus:bg-white focus:shadow-lg focus:shadow-green-100"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-red-50 p-4 text-xs font-bold text-red-600 border border-red-100"
                  >
                    {error}
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-4 text-sm font-black tracking-widest text-white shadow-xl transition-all hover:bg-slate-800 active:scale-95 disabled:bg-slate-200 disabled:shadow-none"
                >
                  {loading ? (
                    <>
                      <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      PROCESSING...
                    </>
                  ) : (
                    <>
                      GET STARTED
                      <ChevronRight size={18} />
                    </>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {!success && (
            <p className="mt-8 text-center text-sm font-bold text-slate-400">
              Already registered?{' '}
              <button onClick={onToggle} className="text-green-600 font-black hover:underline">
                Sign In
              </button>
            </p>
          )}
        </GlassCard>
      </motion.div>
    </div>
  );
}
