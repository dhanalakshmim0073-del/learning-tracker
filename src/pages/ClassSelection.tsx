import React from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import GlassCard from '../components/GlassCard';
import { ClassLevel } from '../types';
import { Sparkles } from 'lucide-react';

interface ClassSelectionProps {
  onSelect: (level: ClassLevel) => void;
}

export default function ClassSelection({ onSelect }: ClassSelectionProps) {
  const classes: ClassLevel[] = ['6', '7', '8', '9', '10'];

  const handleSelect = async (level: ClassLevel) => {
    if (auth.currentUser) {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        classLevel: level
      });
      onSelect(level);
    }
  };

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-black tracking-tight text-glow">Select Your Class</h1>
        <p className="mt-4 text-lg text-white/50">Tailoring your learning experience</p>
      </div>

      <div className="grid grid-cols-2 gap-6 md:grid-cols-5">
        {classes.map((level) => (
          <button
            key={level}
            onClick={() => handleSelect(level)}
            className="group relative"
          >
            <div className="absolute -inset-0.5 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 opacity-0 blur transition-all group-hover:opacity-100" />
            <GlassCard className="relative flex aspect-square w-32 flex-col items-center justify-center p-0 transition-all group-hover:scale-105 group-active:scale-95">
              <span className="text-sm font-medium uppercase tracking-widest text-white/40">Class</span>
              <span className="text-4xl font-black">{level}</span>
              <div className="mt-2 text-indigo-400 opacity-0 transition-opacity group-hover:opacity-100">
                <Sparkles size={20} />
              </div>
            </GlassCard>
          </button>
        ))}
      </div>
    </div>
  );
}
