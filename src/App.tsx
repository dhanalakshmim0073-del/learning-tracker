import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { UserProfile } from './types';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Lessons from './pages/Lessons';
import WeeklyTest from './pages/WeeklyTest';
import DoubtSection from './pages/DoubtSection';
import ClassSelection from './pages/ClassSelection';
import Leaderboard from './pages/Leaderboard';
import TeacherDashboard from './pages/TeacherDashboard';
import Sidebar from './components/Sidebar';
import { motion, AnimatePresence } from 'motion/react';

type Page = 'dashboard' | 'lessons' | 'tests' | 'doubts' | 'class-selection' | 'leaderboard' | 'teacher-dashboard' | 'login' | 'register';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [language, setLanguage] = useState<'en' | 'kn'>('en');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          const profile = userDoc.data() as UserProfile;
          setUser(profile);
          if (!profile.classLevel && profile.role === 'student') {
            setCurrentPage('class-selection');
          } else {
            setCurrentPage('dashboard');
          }
        }
      } else {
        setUser(null);
        setCurrentPage('login');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#f0fdf4]">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="h-12 w-12 rounded-xl border-4 border-green-600 border-t-transparent"
        />
      </div>
    );
  }

  const renderPage = () => {
    if (!user) {
      if (currentPage === 'register') return <Register onToggle={() => setCurrentPage('login')} onRegister={() => setCurrentPage('class-selection')} />;
      return <Login onToggle={() => setCurrentPage('register')} />;
    }

    if (user.role === 'student' && (!user.classLevel || currentPage === 'class-selection')) {
      return <ClassSelection onSelect={(level) => {
        setUser(prev => prev ? { ...prev, classLevel: level } : null);
        setCurrentPage('dashboard');
      }} />;
    }

    switch (currentPage) {
      case 'dashboard': return <Dashboard user={user} lang={language} />;
      case 'lessons': return <Lessons user={user} setUser={setUser} lang={language} />;
      case 'tests': return <WeeklyTest user={user} lang={language} />;
      case 'doubts': return <DoubtSection user={user} />;
      case 'leaderboard': return <Leaderboard user={user} lang={language} />;
      case 'teacher-dashboard': return <TeacherDashboard user={user} lang={language} />;
      default: return <Dashboard user={user} lang={language} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f0fdf4] text-slate-900 transition-colors duration-500">
      <div className="atmosphere-bg" />
      
      {user && (
        <Sidebar 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage} 
          user={user}
          language={language}
          setLanguage={setLanguage}
        />
      )}

      <main className="flex-1 overflow-y-auto px-4 py-8 md:px-8">
        <div className="mx-auto max-w-6xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage + language}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
