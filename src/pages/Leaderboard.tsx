import React, { useEffect, useState } from 'react';
import { collection, query, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../types';
import GlassCard from '../components/GlassCard';
import { Trophy, Medal, Crown, Star } from 'lucide-react';
import { cn } from '../lib/utils';

interface LeaderboardProps {
  user: UserProfile;
  lang: 'en' | 'kn';
}

const translations = {
  en: {
    title: 'Top Achievers',
    subtitle: 'Rankings based on test performance and lesson completion',
    noUsers: 'No rankings available yet',
    rank: 'Rank',
    student: 'Student',
    class: 'Class',
    score: 'Score',
    yourRank: 'Your current standing'
  },
  kn: {
    title: 'ಉನ್ನತ ಸಾಧಕರು',
    subtitle: 'ಪರೀಕ್ಷೆಯ ಪ್ರದರ್ಶನ ಮತ್ತು ಪಾಠ ಪೂರ್ಣಗೊಳಿಸುವಿಕೆಯ ಆಧಾರದ ಮೇಲೆ ಶ್ರೇಯಾಂಕಗಳು',
    noUsers: 'ಇನ್ನೂ ಯಾವುದೇ ಶ್ರೇಯಾಂಕಗಳು ಲಭ್ಯವಿಲ್ಲ',
    rank: 'ಶ್ರೇಣಿ',
    student: 'ವಿದ್ಯಾರ್ಥಿ',
    class: 'ತರಗತಿ',
    score: 'ಅಂಕ',
    yourRank: 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಾನ'
  }
};

export default function Leaderboard({ user, lang }: LeaderboardProps) {
  const [leaders, setLeaders] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const t = translations[lang];

  useEffect(() => {
    const fetchLeaders = async () => {
      const q = query(
        collection(db, 'users'),
        orderBy('completedLessons', 'desc'),
        limit(10)
      );
      const snap = await getDocs(q);
      setLeaders(snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
      setLoading(false);
    };
    fetchLeaders();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="text-center md:text-left">
        <h1 className="text-4xl font-black tracking-tight text-green-900 flex items-center justify-center md:justify-start gap-4">
          <Trophy size={40} className="text-amber-500" />
          {t.title}
        </h1>
        <p className="mt-2 text-slate-500 font-medium max-w-2xl">{t.subtitle}</p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <GlassCard className="p-0 overflow-hidden border-none shadow-2xl shadow-green-900/5">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-green-50 bg-green-50/50">
                    <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-green-700">{t.rank}</th>
                    <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-green-700">{t.student}</th>
                    <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-green-700">{t.class}</th>
                    <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-green-700 text-right">{t.score}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-50">
                  {leaders.map((leader, index) => {
                    const isTop3 = index < 3;
                    return (
                      <tr key={leader.uid} className={cn(
                        "transition-colors hover:bg-green-50/30",
                        leader.uid === user.uid && "bg-amber-50/50"
                      )}>
                        <td className="px-8 py-6">
                           <div className="flex items-center justify-center w-8 h-8 font-black rounded-lg">
                              {index === 0 ? <Crown size={24} className="text-amber-500" /> : 
                               index === 1 ? <Medal size={24} className="text-slate-400" /> :
                               index === 2 ? <Medal size={24} className="text-amber-700" /> :
                               <span className="text-slate-400 text-lg">#{index + 1}</span>}
                           </div>
                        </td>
                        <td className="px-8 py-6">
                           <div className="flex items-center gap-4">
                              <div className={cn(
                                "h-10 w-10 rounded-xl flex items-center justify-center font-bold text-white shadow-lg",
                                index === 0 ? "bg-amber-400 shadow-amber-200" :
                                index === 1 ? "bg-slate-300 shadow-slate-100" :
                                index === 2 ? "bg-amber-600 shadow-amber-200" :
                                "bg-green-100 text-green-700 shadow-none border border-green-200"
                              )}>
                                 {leader.name[0]}
                              </div>
                              <div>
                                <p className="font-bold text-slate-800">{leader.name}</p>
                                {leader.uid === user.uid && <span className="text-[10px] font-black uppercase text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">YOU</span>}
                              </div>
                           </div>
                        </td>
                        <td className="px-8 py-6 font-bold text-slate-500">{leader.classLevel}</td>
                        <td className="px-8 py-6 text-right font-black text-green-600">
                          {leader.completedLessons?.length * 10} pts
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {leaders.length === 0 && !loading && (
              <div className="py-20 text-center font-bold text-slate-300 italic">{t.noUsers}</div>
            )}
          </GlassCard>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <GlassCard className="bg-gradient-to-br from-green-600 to-emerald-700 border-none text-white p-8">
            <Star className="mb-4 text-amber-300 fill-amber-300" size={32} />
            <h3 className="text-2xl font-black">{t.yourRank}</h3>
            <p className="mt-2 text-green-50 font-medium leading-relaxed">Keep completing lessons and taking weekly tests to reach the Top 3!</p>
            <div className="mt-8 flex items-baseline gap-2">
              <span className="text-5xl font-black">#4</span>
              <span className="text-lg font-bold text-green-200">Global Rank</span>
            </div>
          </GlassCard>

          <div className="rounded-3xl bg-amber-50 border border-amber-100 p-8">
            <h4 className="text-sm font-black uppercase tracking-widest text-amber-700 mb-4">Incentives</h4>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-white flex items-center justify-center text-amber-600 shadow-sm">🏆</div>
                <p className="text-xs font-bold text-amber-900/60 leading-relaxed">Students in Top 3 get extra counseling sessions with experts.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
