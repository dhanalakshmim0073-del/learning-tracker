import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, addDoc, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, Test, TestResult } from '../types';
import GlassCard from '../components/GlassCard';
import { ClipboardCheck, ChevronRight, ChevronLeft, CheckCircle2, AlertCircle, Trophy, Timer } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface WeeklyTestProps {
  user: UserProfile;
  lang: 'en' | 'kn';
}

const translations = {
  en: {
    title: 'Weekly Assessment',
    subtitle: 'Test your knowledge from this week’s lessons',
    noTest: 'No test available for your class this week.',
    started: 'Assessment in progress',
    question: 'Question',
    submit: 'Submit Assessment',
    results: 'Assessment Results',
    score: 'Your Score',
    grade: 'Grade',
    perfect: 'Perfect! Outstanding work.',
    good: 'Good job! Keep practicing.',
    needsWork: 'Nice try! Review the lessons again.',
    back: 'Back to Dashboard',
    retake: 'Take Another Test',
    select: 'Select an answer to continue',
    next: 'Next Question',
    prev: 'Previous',
    finish: 'Finish Test',
    start: 'Start Assessment',
    of: 'of',
    questionsCount: 'Questions',
    minutes: 'Minutes'
  },
  kn: {
    title: 'ವಾರದ ಮೌಲ್ಯಮಾಪನ',
    subtitle: 'ಈ ವಾರದ ಪಾಠಗಳಿಂದ ನಿಮ್ಮ ಜ್ಞಾನವನ್ನು ಪರೀಕ್ಷಿಸಿ',
    noTest: 'ಈ ವಾರ ನಿಮ್ಮ ತರಗತಿಗೆ ಯಾವುದೇ ಪರೀಕ್ಷೆ ಲಭ್ಯವಿಲ್ಲ.',
    started: 'ಮೌಲ್ಯಮಾಪನ ನಡೆಯುತ್ತಿದೆ',
    question: 'ಪ್ರಶ್ನೆ',
    submit: 'ಮೌಲ್ಯಮಾಪನವನ್ನು ಸಲ್ಲಿಸಿ',
    results: 'ಮೌಲ್ಯಮಾಪನ ಫಲಿತಾಂಶಗಳು',
    score: 'ನಿಮ್ಮ ಅಂಕಗಳು',
    grade: 'ದರ್ಜೆ',
    perfect: 'ಅದ್ಭುತ! ಅತ್ಯುತ್ತಮ ಕೆಲಸ.',
    good: 'ಒಳ್ಳೆಯ ಕೆಲಸ! ಅಭ್ಯಾಸ ಮುಂದುವರೆಸಿ.',
    needsWork: 'ಉತ್ತಮ ಪ್ರಯತ್ನ! ಪಾಠಗಳನ್ನು ಮತ್ತೊಮ್ಮೆ ಗಮನಿಸಿ.',
    back: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ',
    retake: 'ಮತ್ತೊಂದು ಪರೀಕ್ಷೆ ತೆಗೆದುಕೊಳ್ಳಿ',
    select: 'ಮುಂದುವರಿಯಲು ಉತ್ತರವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    next: 'ಮುಂದಿನ ಪ್ರಶ್ನೆ',
    prev: 'ಹಿಂದಿನದು',
    finish: 'ಪರೀಕ್ಷೆ ಮುಗಿಸಿ',
    start: 'ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸಿ',
    of: 'ರ',
    questionsCount: 'ಪ್ರಶ್ನೆಗಳು',
    minutes: 'ನಿಮಿಷಗಳು'
  }
};

export default function WeeklyTest({ user, lang }: WeeklyTestProps) {
  const [test, setTest] = useState<Test | null>(null);
  const [loading, setLoading] = useState(true);
  const [isTestActive, setIsTestActive] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [finalScore, setFinalScore] = useState<{ score: number; total: number } | null>(null);
  const t = translations[lang];

  useEffect(() => {
    const fetchTest = async () => {
      const q = query(
        collection(db, 'tests'),
        where('classLevel', '==', user.classLevel),
        limit(1)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        setTest({ id: snap.docs[0].id, ...snap.docs[0].data() } as Test);
      }
      setLoading(false);
    };
    fetchTest();
  }, [user.classLevel]);

  const handleAnswer = (option: string) => {
    if (!test) return;
    setAnswers(prev => ({
      ...prev,
      [test.questions[currentQuestionIndex].id || test.questions[currentQuestionIndex].question]: option
    }));
  };

  const handleSubmit = async () => {
    if (!test || !user) return;
    
    let score = 0;
    test.questions.forEach(q => {
      const key = q.id || q.question;
      if (answers[key] === q.answer) score++;
    });

    const result: Omit<TestResult, 'id'> = {
      userId: user.uid,
      testId: test.id,
      testTitle: test.title,
      score,
      total: test.questions.length,
      completedAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'results'), result);
      setFinalScore({ score, total: test.questions.length });
      setSubmitted(true);
      setIsTestActive(false);
    } catch (error) {
      console.error("Error submitting test:", error);
    }
  };

  if (loading) return <div className="animate-pulse space-y-4">
    <div className="h-64 rounded-3xl bg-slate-100" />
    <div className="h-12 rounded-xl bg-slate-100" />
  </div>;

  if (!test) return (
    <div className="max-w-2xl mx-auto py-12">
      <GlassCard className="text-center py-20 border-none shadow-xl">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-green-50 text-green-600">
          <AlertCircle size={40} />
        </div>
        <h3 className="text-2xl font-black text-slate-800">{t.noTest}</h3>
        <p className="mt-2 text-slate-400 font-medium italic">Check back soon for weekly updates!</p>
      </GlassCard>
    </div>
  );

  if (!isTestActive && !submitted) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
        <header>
           <h1 className="text-4xl font-black tracking-tight text-green-900">{t.title}</h1>
           <p className="mt-2 text-slate-500 font-medium">{t.subtitle}</p>
        </header>
        
        <GlassCard className="p-10 border-none shadow-2xl relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
              <ClipboardCheck size={120} />
           </div>
           <div className="mb-4 flex items-center gap-2">
              <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-green-700">Week {test.weekNumber || 1}</span>
              <span className="text-slate-400 font-bold text-xs">Class {test.classLevel}</span>
           </div>
           <h3 className="text-3xl font-black text-slate-800">{test.title}</h3>
           <div className="mt-8 flex gap-8">
              <div className="flex items-center gap-3">
                 <div className="h-10 w-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                    <ClipboardCheck size={20} />
                 </div>
                 <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t.questionsCount}</p>
                    <p className="text-lg font-black text-slate-800">{test.questions.length}</p>
                 </div>
              </div>
              <div className="flex items-center gap-3">
                 <div className="h-10 w-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                    <Timer size={20} />
                 </div>
                 <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t.minutes}</p>
                    <p className="text-lg font-black text-slate-800">15</p>
                 </div>
              </div>
           </div>
           <button
             onClick={() => setIsTestActive(true)}
             className="mt-12 group flex w-full items-center justify-center gap-2 rounded-2xl bg-green-600 py-4 font-black text-white hover:bg-green-700 shadow-xl shadow-green-200 transition-all hover:-translate-y-1"
           >
             {t.start}
             <ChevronRight size={20} className="transition-transform group-hover:translate-x-1" />
           </button>
        </GlassCard>
      </div>
    );
  }

  if (submitted && finalScore) {
    const percentage = (finalScore.score / finalScore.total) * 100;
    return (
      <div className="max-w-2xl mx-auto py-12">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <GlassCard className="text-center p-12 border-none shadow-2xl">
            <div className="mx-auto mb-8 relative">
              <motion.div 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }} 
                className="h-32 w-32 rounded-full border-8 border-green-100 bg-green-50 flex items-center justify-center text-5xl font-black text-green-600 mx-auto"
              >
                {Math.round(percentage)}%
              </motion.div>
              <div className="absolute top-0 right-1/2 translate-x-12 -translate-y-2">
                  <Trophy className="text-amber-400 drop-shadow-lg" size={32} />
              </div>
            </div>
            
            <h2 className="text-4xl font-black text-slate-800">{t.results}</h2>
            <div className="mt-8 flex justify-center gap-12 text-center">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{t.score}</p>
                <p className="text-2xl font-black text-green-600">{finalScore.score} / {finalScore.total}</p>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{t.grade}</p>
                <p className="text-2xl font-black text-slate-800">{percentage >= 80 ? 'A+' : percentage >= 60 ? 'B' : 'C'}</p>
              </div>
            </div>
            
            <p className="mt-10 text-slate-500 font-bold italic">
              {percentage >= 80 ? t.perfect : percentage >= 50 ? t.good : t.needsWork}
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-12 rounded-2xl bg-green-600 px-10 py-4 font-black text-white hover:bg-green-700 shadow-xl shadow-green-200 transition-all active:scale-95"
            >
              {t.back}
            </button>
          </GlassCard>
        </motion.div>
      </div>
    );
  }

  const currentQuestion = test.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / test.questions.length) * 100;
  const currentKey = currentQuestion.id || currentQuestion.question;

  return (
    <div className="mx-auto max-w-2xl space-y-8 py-8">
      <header className="flex items-center justify-between">
        <div>
           <h1 className="text-sm font-black uppercase tracking-widest text-green-600">{test.title}</h1>
           <p className="mt-1 text-slate-400 font-bold">{t.started}</p>
        </div>
        <div className="text-right">
           <span className="text-3xl font-black text-green-600">{currentQuestionIndex + 1}</span>
           <span className="text-slate-300 font-bold"> / {test.questions.length}</span>
        </div>
      </header>

      <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden shadow-inner">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-gradient-to-r from-green-400 to-green-600" 
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <GlassCard className="p-10 border-none shadow-xl">
            <h3 className="text-xl font-bold leading-relaxed text-slate-800 md:text-2xl">
              {currentQuestion.question}
            </h3>

            <div className="mt-10 space-y-3">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(option)}
                  className={cn(
                    "w-full rounded-2xl border-2 p-5 text-left font-bold transition-all group relative overflow-hidden",
                    answers[currentKey] === option
                      ? "border-green-600 bg-green-50 text-green-700"
                      : "border-slate-100 bg-white hover:border-green-200 hover:bg-green-50/30 text-slate-600"
                  )}
                >
                  <div className="flex items-center gap-4 relative z-10">
                    <div className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-black transition-all",
                      answers[currentKey] === option
                        ? "bg-green-600 text-white shadow-lg shadow-green-100"
                        : "bg-slate-100 text-slate-400 group-hover:bg-green-100"
                    )}>
                      {String.fromCharCode(65 + idx)}
                    </div>
                    {option}
                  </div>
                  {answers[currentKey] === option && (
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 text-green-600">
                      <CheckCircle2 size={24} />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <button
          disabled={currentQuestionIndex === 0}
          onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
          className="flex items-center gap-2 rounded-xl px-4 py-2 font-bold text-slate-300 hover:text-green-600 transition-colors disabled:opacity-0"
        >
          <ChevronLeft size={20} />
          {t.prev}
        </button>

        {currentQuestionIndex === test.questions.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={!answers[currentKey]}
            className="flex items-center gap-2 rounded-2xl bg-green-600 px-10 py-4 font-black text-white shadow-xl shadow-green-200 transition-all hover:bg-green-700 disabled:bg-slate-200"
          >
            {t.finish}
            <ChevronRight size={20} />
          </button>
        ) : (
          <button
            disabled={!answers[currentKey]}
            onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
            className="group flex items-center gap-2 rounded-2xl bg-slate-900 px-8 py-4 font-black text-white hover:bg-slate-800 transition-all disabled:bg-slate-100 disabled:text-slate-300"
          >
            {t.next}
            <ChevronRight size={20} className="transition-transform group-hover:translate-x-1" />
          </button>
        )}
      </div>
    </div>
  );
}
