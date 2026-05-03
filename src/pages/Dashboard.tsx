import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, TestResult, Lesson } from '../types';
import GlassCard from '../components/GlassCard';
import { BookOpen, Trophy, Target, TrendingUp, Clock, ChevronRight, RefreshCw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'motion/react';
import { seedInitialData } from '../lib/seedData';
import { cn } from '../lib/utils';

interface DashboardProps {
  user: UserProfile;
  lang: 'en' | 'kn';
}

const translations = {
  en: {
    welcome: 'Hello',
    subtitle: 'Your learning progress for Class',
    lessons: 'Lessons Completed',
    avgScore: 'Avg. Test Score',
    nextTest: 'Next Weekly Test',
    start: 'Start Test',
    performance: 'Performance Trend',
    recent: 'Recent Results',
    reminders: 'Smart Reminders',
    insight1: 'You are {percentage}% complete',
    insight2: 'You need {count} more lessons to finish this week',
    insight3: 'Your performance improved 📈',
    noActivity: 'No activity yet',
    week: 'Week'
  },
  kn: {
    welcome: 'ನಮಸ್ಕಾರ',
    subtitle: 'ನಿಮ್ಮ ಕಲಿಕೆಯ ಪ್ರಗತಿ - ತರಗತಿ',
    lessons: 'ಪೂರ್ಣಗೊಂಡ ಪಾಠಗಳು',
    avgScore: 'ಸರಾಸರಿ ಅಂಕ',
    nextTest: 'ಮುಂದಿನ ವಾರದ ಪರೀಕ್ಷೆ',
    start: 'ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸಿ',
    performance: 'ಕಾರ್ಯಕ್ಷಮತೆಯ ಪ್ರವೃತ್ತಿ',
    recent: 'ಇತ್ತೀಚಿನ ಫಲಿತಾಂಶಗಳು',
    reminders: 'ಸ್ಮಾರ್ಟ್ ಜ್ಞಾಪನೆಗಳು',
    insight1: 'ನೀವು ಶೇಕಡಾ {percentage} ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಿ',
    insight2: 'ಈ ವಾರವನ್ನು ಮುಗಿಸಲು ನಿಮಗೆ ಇನ್ನೂ {count} ಪಾಠಗಳು ಬೇಕು',
    insight3: 'ನಿಮ್ಮ ಪ್ರದರ್ಶನ ಸುಧಾರಿಸಿದೆ 📈',
    noActivity: 'ಇನ್ನೂ ಯಾವುದೇ ಚಟುವಟಿಕೆ ಇಲ್ಲ',
    week: 'ವಾರ'
  }
};

export default function Dashboard({ user, lang }: DashboardProps) {
  const [results, setResults] = useState<TestResult[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const t = translations[lang];

  const handleSeed = async () => {
    setSeeding(true);
    await seedInitialData();
    window.location.reload();
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resultsQuery = query(
          collection(db, 'results'),
          where('userId', '==', user.uid),
          orderBy('completedAt', 'desc'),
          limit(5)
        );
        const lessonsQuery = query(
          collection(db, 'lessons'),
          where('classLevel', '==', user.classLevel)
        );

        const [resultsSnap, lessonsSnap] = await Promise.all([
          getDocs(resultsQuery),
          getDocs(lessonsQuery)
        ]);

        setResults(resultsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as TestResult)));
        setLessons(lessonsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson)));
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const completionRate = lessons.length > 0 
    ? Math.round((user.completedLessons.length / lessons.length) * 100) 
    : 0;

  const averageScore = results.length > 0
    ? Math.round((results.reduce((acc, r) => acc + (r.score / r.total), 0) / results.length) * 100)
    : 0;

  const lessonsNeeded = Math.max(0, 3 - (user.completedLessons.length % 3));

  const chartData = [...results].reverse().map(r => ({
    name: `${t.week} ${r.testTitle.match(/\d+/)?.[0] || ''}`,
    score: Math.round((r.score / r.total) * 100)
  }));

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="h-32 rounded-3xl bg-slate-200/50" />
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      <div className="h-40 rounded-3xl bg-slate-200/50" />
      <div className="h-40 rounded-3xl bg-slate-200/50" />
      <div className="h-40 rounded-3xl bg-slate-200/50" />
    </div>
  </div>;

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-green-900">{t.welcome}, {user.name.split(' ')[0]}!</h1>
          <p className="mt-1 text-slate-500 font-medium">{t.subtitle} {user.classLevel}</p>
        </div>
        <div className="flex items-center gap-4">
          {lessons.length === 0 && (
            <button 
              onClick={handleSeed}
              disabled={seeding}
              className="flex items-center gap-2 rounded-xl bg-green-100 px-4 py-2 text-sm font-bold text-green-700 hover:bg-green-200 transition-all border border-green-200"
            >
              <RefreshCw size={16} className={seeding ? "animate-spin" : ""} />
              {seeding ? "Seeding..." : "Seed Data"}
            </button>
          )}
          <div className="flex items-center gap-2 text-sm font-bold text-slate-400">
            <Clock size={16} />
            {new Date(user.createdAt).toLocaleDateString()}
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <GlassCard className="relative overflow-hidden border-none shadow-xl shadow-green-900/5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{t.lessons}</p>
              <h3 className="mt-2 text-4xl font-black text-green-900">{user.completedLessons.length} <span className="text-lg text-slate-300">/ {lessons.length}</span></h3>
            </div>
            <div className="rounded-2xl bg-green-100 p-3 text-green-600">
              <BookOpen size={24} />
            </div>
          </div>
          <div className="mt-6">
            <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden shadow-inner">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${completionRate}%` }}
                className="h-full bg-gradient-to-r from-green-400 to-green-600 shadow-[0_0_15px_rgba(34,197,94,0.3)]" 
              />
            </div>
            <p className="mt-2 text-right text-xs font-bold text-green-600">{t.insight1.replace('{percentage}', completionRate.toString())}</p>
          </div>
        </GlassCard>

        <GlassCard className="border-none shadow-xl shadow-green-900/5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{t.avgScore}</p>
              <h3 className="mt-2 text-4xl font-black text-slate-800">{averageScore}%</h3>
            </div>
            <div className="rounded-2xl bg-amber-100 p-3 text-amber-600">
              <Trophy size={24} />
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-6 w-6 rounded-full border-2 border-white bg-green-100" />
              ))}
            </div>
            <p className="text-xs font-bold text-slate-400">{t.insight3}</p>
          </div>
        </GlassCard>

        <GlassCard className="border-none shadow-xl shadow-green-900/5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{t.nextTest}</p>
              <h3 className="mt-2 text-2xl font-black text-slate-800">{t.week} {results.length + 1}</h3>
            </div>
            <div className="rounded-2xl bg-blue-100 p-3 text-blue-600">
              <Target size={24} />
            </div>
          </div>
          <button className="mt-6 group flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-bold text-white transition-all hover:bg-green-700 shadow-lg shadow-green-200">
            {t.start}
            <ChevronRight size={18} className="transition-transform group-hover:translate-x-1" />
          </button>
        </GlassCard>
      </div>

      {/* Insights & Reminders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <GlassCard className="lg:col-span-1 bg-green-50/50 border-green-100">
          <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-green-700 mb-4">
            <RefreshCw size={16} />
            {t.reminders}
          </h3>
          <div className="space-y-3">
             <div className="flex items-center gap-3 p-3 rounded-xl bg-white/80 shadow-sm border border-green-100">
               <div className="h-2 w-2 rounded-full bg-orange-400 animate-pulse" />
               <p className="text-xs font-bold text-slate-700">{t.insight2.replace('{count}', lessonsNeeded.toString())}</p>
             </div>
             <div className="flex items-center gap-3 p-3 rounded-xl bg-white/80 shadow-sm border border-green-100">
               <div className="h-2 w-2 rounded-full bg-green-400" />
               <p className="text-xs font-bold text-slate-700">{t.insight3}</p>
             </div>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-3 border-none shadow-xl">
          <div className="mb-8 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-lg font-black text-slate-800">
              <TrendingUp size={20} className="text-green-600" />
              {t.performance}
            </h3>
            <span className="text-xs font-black uppercase tracking-widest text-slate-300">Last 5 Tests</span>
          </div>
          <div className="h-[250px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22c55e" stopOpacity={0.8}/>
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#00000005" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} 
                    dy={10}
                  />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip 
                    cursor={{ fill: '#f0fdf4' }}
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      border: 'none',
                      borderRadius: '16px',
                      boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Bar dataKey="score" radius={[8, 8, 8, 8]} barSize={40}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="url(#barGradient)" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-300 font-bold italic">
                {t.noActivity}
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
