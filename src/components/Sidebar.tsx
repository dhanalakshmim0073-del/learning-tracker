import { LayoutDashboard, BookOpen, ClipboardCheck, MessageSquare, LogOut, GraduationCap, Trophy, Globe } from 'lucide-react';
import { auth } from '../lib/firebase';
import { cn } from '../lib/utils';
import { UserProfile } from '../types';

interface SidebarProps {
  currentPage: string;
  setCurrentPage: (page: any) => void;
  user: UserProfile;
  language: 'en' | 'kn';
  setLanguage: (lang: 'en' | 'kn') => void;
}

const translations = {
  en: {
    dashboard: 'Dashboard',
    lessons: 'Lessons',
    tests: 'Weekly Test',
    doubts: 'Doubts',
    leaderboard: 'Leaderboard',
    teacher: 'Teacher Monitor',
    signOut: 'Sign Out',
    class: 'Class'
  },
  kn: {
    dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    lessons: 'ಪಾಠಗಳು',
    tests: 'ವಾರದ ಪರೀಕ್ಷೆ',
    doubts: 'ಅನುಮಾನಗಳು',
    leaderboard: 'ಶ್ರೇಯಾಂಕ',
    teacher: 'ಶಿಕ್ಷಕರ ಮೇಲ್ವಿಚಾರಣೆ',
    signOut: 'ಹೊರಹೋಗಿ',
    class: 'ತರಗತಿ'
  }
};

export default function Sidebar({ currentPage, setCurrentPage, user, language, setLanguage }: SidebarProps) {
  const t = translations[language];

  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'lessons', label: t.lessons, icon: BookOpen },
    { id: 'tests', label: t.tests, icon: ClipboardCheck },
    { id: 'doubts', label: t.doubts, icon: MessageSquare },
    { id: 'leaderboard', label: t.leaderboard, icon: Trophy },
  ];

  if (user.role === 'teacher') {
    menuItems.push({ id: 'teacher-dashboard', label: t.teacher, icon: LayoutDashboard });
  }

  return (
    <aside className="sticky top-0 h-screen w-64 flex-col border-r border-green-100 bg-white/60 backdrop-blur-xl md:flex hidden">
      <div className="flex items-center gap-3 p-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white shadow-lg shadow-green-200">
          <GraduationCap size={24} />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-green-900">RuralGrow</h1>
      </div>

      <nav className="flex-1 space-y-1 px-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all group",
              currentPage === item.id 
                ? "bg-green-600 text-white shadow-xl shadow-green-200/50" 
                : "text-slate-500 hover:bg-green-50 hover:text-green-700"
            )}
          >
            <item.icon size={20} className={cn(
              "transition-transform group-hover:scale-110",
              currentPage === item.id ? "text-white" : "text-slate-400 group-hover:text-green-600"
            )} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 space-y-4">
        <div className="flex rounded-xl bg-slate-100 p-1">
          <button
            onClick={() => setLanguage('en')}
            className={cn(
              "flex-1 rounded-lg py-1.5 text-[10px] font-bold uppercase transition-all",
              language === 'en' ? "bg-white text-green-700 shadow-sm" : "text-slate-400"
            )}
          >
            English
          </button>
          <button
            onClick={() => setLanguage('kn')}
            className={cn(
              "flex-1 rounded-lg py-1.5 text-[10px] font-bold uppercase transition-all",
              language === 'kn' ? "bg-white text-green-700 shadow-sm" : "text-slate-400"
            )}
          >
            ಕನ್ನಡ
          </button>
        </div>

        <div className="rounded-2xl border border-green-50 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center font-bold text-white shadow-inner">
              {user.name[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="truncate text-sm font-bold text-slate-800">{user.name}</p>
              <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{t.class} {user.classLevel || 'N/A'}</p>
            </div>
          </div>
          <button
            onClick={() => auth.signOut()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors"
          >
            <LogOut size={14} />
            {t.signOut}
          </button>
        </div>
      </div>
    </aside>
  );
}
