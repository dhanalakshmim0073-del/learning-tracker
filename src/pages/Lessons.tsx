import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { GoogleGenAI } from '@google/genai';
import { db } from '../lib/firebase';
import { UserProfile, Lesson } from '../types';
import GlassCard from '../components/GlassCard';
import { Play, CheckCircle2, Search, Filter, FileText, Download, Sparkles, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface LessonsProps {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  lang: 'en' | 'kn';
}

const translations = {
  en: {
    title: 'Learning Modules',
    search: 'Search lessons...',
    track: 'Knowledge Track',
    lesson: 'Lesson',
    summary: 'AI Smart Summary',
    summarizing: 'Synthesizing knowledge...',
    generate: 'Generate with AI',
    done: 'Mark as Done',
    completed: 'Completed',
    download: 'Download Notes',
    noLessons: 'No lessons available'
  },
  kn: {
    title: 'ಕಲಿಕೆಯ ಮಾಡ್ಯೂಲ್‌ಗಳು',
    search: 'ಪಾಠಗಳನ್ನು ಹುಡುಕಿ...',
    track: 'ಜ್ಞಾನದ ಹಾದಿ',
    lesson: 'ಪಾಠ',
    summary: 'AI ಸ್ಮಾರ್ಟ್ ಸಾರಾಂಶ',
    summarizing: 'ಜ್ಞಾನವನ್ನು ಸಂಶ್ಲೇಷಿಸುತ್ತಿದೆ...',
    generate: 'AI ಯೊಂದಿಗೆ ರಚಿಸಿ',
    done: 'ಪೂರ್ಣಗೊಳಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ',
    completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    download: 'ಟಿಪ್ಪಣಿಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
    noLessons: 'ಯಾವುದೇ ಪಾಠಗಳು ಲಭ್ಯವಿಲ್ಲ'
  }
};

export default function Lessons({ user, setUser, lang }: LessonsProps) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [search, setSearch] = useState('');
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const t = translations[lang];

  useEffect(() => {
    const fetchLessons = async () => {
      const q = query(
        collection(db, 'lessons'),
        where('classLevel', '==', user.classLevel)
      );
      const snap = await getDocs(q);
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson));
      setLessons(data.sort((a, b) => a.order - b.order));
      if (data.length > 0) setSelectedLesson(data[0]);
      setLoading(false);
    };
    fetchLessons();
  }, [user.classLevel]);

  const generateSummary = async () => {
    if (!selectedLesson) return;
    setIsSummarizing(true);
    setAiSummary(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const prompt = `Summarize this educational lesson for a Class ${selectedLesson.classLevel} student in simple ${lang === 'kn' ? 'Kannada' : 'English'}. 
                     Lesson Title: ${selectedLesson.title}. Lesson Description: ${selectedLesson.description}. 
                     Focus on 3-4 key takeaways. Keep it encouraging.`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      setAiSummary(response.text || "No summary generated.");
    } catch (error) {
      console.error("Gemini Error:", error);
      setAiSummary("AI Summarization failed. Please try again later.");
    } finally {
      setIsSummarizing(false);
    }
  };

  const toggleCompletion = async (lessonId: string) => {
    if (!user) return;
    const isCompleted = user.completedLessons.includes(lessonId);
    const userRef = doc(db, 'users', user.uid);
    
    try {
      await updateDoc(userRef, {
        completedLessons: isCompleted ? arrayRemove(lessonId) : arrayUnion(lessonId)
      });
      setUser(prev => prev ? {
        ...prev,
        completedLessons: isCompleted 
          ? prev.completedLessons.filter(id => id !== lessonId)
          : [...prev.completedLessons, lessonId]
      } : null);
    } catch (error) {
      console.error("Error updating completion:", error);
    }
  };

  const filteredLessons = lessons.filter(l => 
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    l.description.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="animate-pulse space-y-4">
    <div className="h-64 w-full rounded-3xl bg-slate-100" />
    <div className="flex gap-4">
      <div className="h-12 w-32 rounded-xl bg-slate-100" />
      <div className="h-12 w-32 rounded-xl bg-slate-100" />
    </div>
  </div>;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Video Player Section */}
      <div className="lg:col-span-8 space-y-6">
        <AnimatePresence mode="wait">
          {selectedLesson ? (
            <motion.div
              key={selectedLesson.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6"
            >
              <div className="aspect-video w-full overflow-hidden rounded-[2.5rem] bg-black shadow-2xl shadow-green-900/10 border-8 border-white">
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${selectedLesson.youtubeId}?autoplay=0`}
                  title={selectedLesson.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
              
              <GlassCard className="p-10 border-none shadow-xl">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                       <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-green-700">Class {selectedLesson.classLevel}</span>
                       <span className="text-slate-400 font-bold text-xs">{t.lesson} {selectedLesson.order}</span>
                    </div>
                    <h2 className="text-3xl font-black text-slate-800">{selectedLesson.title}</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleCompletion(selectedLesson.id)}
                      className={cn(
                        "flex items-center gap-2 rounded-2xl px-6 py-3 font-bold transition-all shadow-lg",
                        user.completedLessons.includes(selectedLesson.id)
                          ? "bg-green-100 text-green-700 shadow-green-100"
                          : "bg-green-600 text-white hover:bg-green-700 shadow-green-200"
                      )}
                    >
                      <CheckCircle2 size={20} />
                      {user.completedLessons.includes(selectedLesson.id) ? t.completed : t.done}
                    </button>
                    <button className="flex items-center justify-center p-3 rounded-2xl bg-white border border-slate-100 text-slate-400 hover:text-green-600 hover:bg-green-50 transition-all shadow-sm">
                       <Download size={20} />
                    </button>
                  </div>
                </div>
                <p className="mt-8 leading-relaxed text-slate-500 font-medium">{selectedLesson.description}</p>

                {/* AI Summary Section */}
                <div className="mt-10 border-t border-slate-100 pt-8">
                  <div className="flex items-center justify-between mb-4">
                     <h4 className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-green-700">
                        <BrainCircuit size={18} />
                        {t.summary}
                     </h4>
                     {!aiSummary && !isSummarizing && (
                       <button 
                        onClick={generateSummary}
                        className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-green-600 transition-colors"
                       >
                         <Sparkles size={14} />
                         {t.generate}
                       </button>
                     )}
                  </div>
                  
                  <AnimatePresence mode="wait">
                    {isSummarizing ? (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-3 py-4 text-sm font-bold text-slate-400 italic"
                      >
                         <div className="h-4 w-4 rounded-full border-2 border-green-600 border-t-transparent animate-spin" />
                         {t.summarizing}
                      </motion.div>
                    ) : aiSummary ? (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl bg-green-50/50 p-6 text-sm leading-relaxed text-slate-600 font-medium border border-green-100/50"
                      >
                         {aiSummary}
                      </motion.div>
                    ) : (
                      <div className="py-4 text-xs text-slate-300 font-medium italic">
                         Press generate to synthesize key points from this lesson.
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </GlassCard>
            </motion.div>
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center rounded-[2.5rem] border-4 border-dashed border-slate-200 bg-white text-slate-300">
              <Play size={48} className="animate-pulse" />
              <p className="mt-4 font-black uppercase tracking-widest text-sm">Select a module to start</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Playlist Section */}
      <div className="lg:col-span-4 space-y-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
            <input
              type="text"
              placeholder={t.search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-slate-100 bg-white py-3.5 pl-12 pr-4 text-sm font-medium outline-none transition-all focus:border-green-300 focus:shadow-lg focus:shadow-green-100"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-300 px-2">{t.track}</h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-green-100">
            {filteredLessons.map((lesson) => (
              <button
                key={lesson.id}
                onClick={() => {
                  setSelectedLesson(lesson);
                  setAiSummary(null); // Reset AI summary when changing lessons
                }}
                className={cn(
                  "group relative w-full text-left transition-all",
                  selectedLesson?.id === lesson.id ? "scale-[1.02]" : "hover:translate-x-1"
                )}
              >
                <div className={cn(
                  "flex items-center gap-4 rounded-2xl border p-4 transition-all",
                  selectedLesson?.id === lesson.id
                    ? "border-green-200 bg-white shadow-xl shadow-green-900/5 ring-2 ring-green-100"
                    : "border-transparent bg-white hover:border-green-100 hover:shadow-lg"
                )}>
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <img
                      src={`https://img.youtube.com/vi/${lesson.youtubeId}/mqdefault.jpg`}
                      alt={lesson.title}
                      className="h-full w-full object-cover blur-[1px] group-hover:blur-0 transition-all opacity-80"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Play size={14} className="text-white fill-white" />
                    </div>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className={cn(
                      "truncate text-sm font-bold",
                      selectedLesson?.id === lesson.id ? "text-green-800" : "text-slate-700"
                    )}>{lesson.title}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{t.lesson} {lesson.order}</p>
                  </div>
                  {user.completedLessons.includes(lesson.id) && (
                    <div className="text-green-500">
                      <CheckCircle2 size={18} />
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Resources card */}
        <div className="rounded-3xl bg-slate-900 p-6 text-white overflow-hidden relative group">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <FileText size={80} />
           </div>
           <h4 className="text-lg font-black">{t.download}</h4>
           <p className="mt-2 text-slate-400 text-xs font-medium">Get curated PDF notes for this week's topics.</p>
           <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-3 text-xs font-black uppercase tracking-widest hover:bg-white/20 transition-all">
              <Download size={14} />
              PDF Format
           </button>
        </div>
      </div>
    </div>
  );
}
