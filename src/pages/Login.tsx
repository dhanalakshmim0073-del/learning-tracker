import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { GraduationCap, Mail, Lock, LogIn, Sparkles, ChevronRight, Loader2 } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { handleAuthError, signInWithGoogle } from '../services/authService';

interface LoginProps {
  onToggle: () => void;
}

export default function Login({ onToggle }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setError(handleAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setSocialLoading(true);
    setError('');
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSocialLoading(false);
    }
  };

  const isAnyLoading = loading || socialLoading;

  return (
    <div className="flex min-h-[80vh] items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="mb-10 text-center">
          <motion.div 
            initial={{ scale: 0 }} 
            animate={{ scale: 1 }} 
            transition={{ type: 'spring', damping: 10 }}
            className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-600 text-white shadow-xl shadow-green-200"
          >
            <GraduationCap size={32} />
          </motion.div>
          <h1 className="text-4xl font-black tracking-tight text-green-900">Welcome Back!</h1>
          <p className="mt-2 font-bold text-slate-400 font-sans">Rural Learning Excellence Platform</p>
        </div>

        <GlassCard className="p-10 border-none shadow-2xl shadow-green-900/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
             <Sparkles size={80} className="text-green-600" />
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-green-600" size={18} />
                <input
                  type="email"
                  placeholder="student@ruralgrow.org"
                  value={email}
                  disabled={isAnyLoading}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:border-green-300 focus:bg-white focus:shadow-lg focus:shadow-green-100 placeholder:text-slate-200 disabled:opacity-50"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400">Password</label>
                <button type="button" disabled={isAnyLoading} className="text-[10px] font-black uppercase text-green-600 hover:underline">Forgot?</button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-green-600" size={18} />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  disabled={isAnyLoading}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:border-green-300 focus:bg-white focus:shadow-lg focus:shadow-green-100 placeholder:text-slate-200 disabled:opacity-50"
                  required
                />
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="rounded-xl bg-red-50 p-4 text-xs font-bold text-red-600 border border-red-100"
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={isAnyLoading}
              className="group flex w-full items-center justify-center gap-3 rounded-2xl bg-green-600 py-4 font-black tracking-wide text-white shadow-xl shadow-green-200 transition-all hover:bg-green-700 hover:-translate-y-0.5 active:scale-95 disabled:bg-slate-200 disabled:shadow-none"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <LogIn size={20} />}
              {loading ? 'Entering Classroom...' : 'Start Learning'}
              {!loading && <ChevronRight size={20} className="transition-transform group-hover:translate-x-1" />}
            </button>
          </form>

          <p className="mt-10 text-center text-sm font-bold text-slate-400">
            New student?{' '}
            <button
              onClick={onToggle}
              disabled={isAnyLoading}
              className="text-green-600 font-black hover:underline underline-offset-4 disabled:text-slate-300"
            >
              Create Account
            </button>
          </p>
        </GlassCard>
        
        <div className="mt-12 flex flex-col items-center gap-6">
           <div className="flex items-center gap-4 w-full">
              <div className="h-px flex-1 bg-slate-100" />
              <span className="text-[10px] font-black text-slate-300 tracking-widest uppercase">Or continue with</span>
              <div className="h-px flex-1 bg-slate-100" />
           </div>
           
           <div className="flex justify-center gap-12 group">
              <button 
                onClick={handleGoogleLogin}
                disabled={isAnyLoading}
                className="flex flex-col items-center gap-2 hover:opacity-80 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed group/item"
              >
                <div className={cn(
                  "p-3 rounded-xl bg-white shadow-sm border border-slate-100 group-hover/item:shadow-md transition-all",
                  socialLoading && "animate-pulse"
                )}>
                  <img src="https://img.icons8.com/color/48/google-logo.png" alt="Google" className="h-6 w-auto" />
                </div>
                <span className="text-[10px] font-black tracking-widest text-slate-400">GOOGLE</span>
              </button>
              
              <div className="flex flex-col items-center gap-2 grayscale border-none opacity-20 cursor-not-allowed">
                <div className="p-3 rounded-xl bg-white border border-slate-100">
                  <img src="https://img.icons8.com/color/48/microsoft.png" alt="MS" className="h-6 w-auto" />
                </div>
                <span className="text-[10px] font-black tracking-widest text-slate-400">MICROSOFT</span>
              </div>
           </div>
        </div>
      </motion.div>
    </div>
  );
}
