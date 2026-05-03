import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, addDoc, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, Doubt } from '../types';
import GlassCard from '../components/GlassCard';
import { MessageSquare, Send, CheckCircle2, Clock, User, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface DoubtSectionProps {
  user: UserProfile;
}

export default function DoubtSection({ user }: DoubtSectionProps) {
  const [doubts, setDoubts] = useState<Doubt[]>([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'doubts'),
      where('classLevel', '==', user.classLevel),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      setDoubts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Doubt)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user.classLevel]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'doubts'), {
        userId: user.uid,
        userName: user.name,
        classLevel: user.classLevel,
        question: question.trim(),
        status: 'open',
        createdAt: new Date().toISOString()
      });
      setQuestion('');
    } catch (error) {
      console.error("Error posting doubt:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Ask Doubt Form */}
      <div className="lg:col-span-4 space-y-6">
        <header>
          <h1 className="text-3xl font-black tracking-tight text-glow">Doubt Section</h1>
          <p className="mt-2 text-white/50">Ask anything, our experts are here to help!</p>
        </header>

        <GlassCard className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-400">
              <Sparkles size={14} />
              New Question
            </div>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What's on your mind? Be descriptive..."
              className="h-40 w-full resize-none rounded-2xl border border-white/5 bg-white/5 p-4 text-sm outline-none transition-all focus:border-white/20 focus:bg-white/10"
            />
            <button
              type="submit"
              disabled={submitting || !question.trim()}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 font-bold text-black transition-all hover:bg-white/90 disabled:opacity-50"
            >
              Post Doubt
              <Send size={18} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </button>
          </form>
        </GlassCard>

        <div className="rounded-2xl border border-white/5 bg-white/5 p-6">
          <p className="text-sm font-medium text-white/50 leading-relaxed">
            Teacher is usually active between <span className="text-white font-bold">4 PM - 8 PM</span>. 
            You'll get a notification once your doubt is resolved.
          </p>
        </div>
      </div>

      {/* Doubts List */}
      <div className="lg:col-span-8 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Community Discussions</h3>
          <div className="flex gap-2">
            <span className="rounded-lg bg-emerald-500/10 px-3 py-1 text-[10px] font-bold text-emerald-400">
              {doubts.filter(d => d.status === 'resolved').length} Resolved
            </span>
            <span className="rounded-lg bg-orange-500/10 px-3 py-1 text-[10px] font-bold text-orange-400">
              {doubts.filter(d => d.status === 'open').length} Open
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {doubts.map((doubt) => (
              <motion.div
                key={doubt.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                layout
              >
                <GlassCard className="p-0">
                  <div className="p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xs font-bold">
                          {doubt.userName[0]}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{doubt.userName}</p>
                          <p className="text-[10px] text-white/30 truncate max-w-[150px]">{new Date(doubt.createdAt).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className={cn(
                        "flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-tighter",
                        doubt.status === 'resolved' ? "bg-emerald-500/10 text-emerald-400" : "bg-orange-500/10 text-orange-400"
                      )}>
                        {doubt.status === 'resolved' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                        {doubt.status}
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-white/80">{doubt.question}</p>
                  </div>

                  {doubt.answer && (
                    <div className="border-t border-white/5 bg-white/[0.02] p-6">
                      <div className="mb-3 flex items-center gap-2">
                        <User size={14} className="text-indigo-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Response from Expert</span>
                      </div>
                      <p className="text-sm leading-relaxed text-white/60 italic">"{doubt.answer}"</p>
                    </div>
                  )}
                </GlassCard>
              </motion.div>
            ))}
          </AnimatePresence>

          {doubts.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center py-20 text-center text-white/20">
              <MessageSquare size={48} className="mb-4" />
              <p>Be the first to ask a doubt!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
