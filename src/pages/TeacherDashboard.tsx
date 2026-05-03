import React, { useEffect, useState } from 'react';
import { collection, query, getDocs, orderBy, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, TestResult } from '../types';
import GlassCard from '../components/GlassCard';
import { Users, GraduationCap, TrendingUp, Search, UserCircle2, ChevronRight, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface TeacherDashboardProps {
  user: UserProfile;
  lang: 'en' | 'kn';
}

export default function TeacherDashboard({ user, lang }: TeacherDashboardProps) {
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [results, setResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const usersQuery = query(collection(db, 'users'), where('role', '==', 'student'));
      const resultsQuery = query(collection(db, 'results'), orderBy('completedAt', 'desc'));
      
      const [usersSnap, resultsSnap] = await Promise.all([
        getDocs(usersQuery),
        getDocs(resultsQuery)
      ]);

      setStudents(usersSnap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
      setResults(resultsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as TestResult)));
      setLoading(false);
    };
    fetchData();
  }, []);

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.classLevel?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 className="text-4xl font-black text-green-900 tracking-tight">Teacher Console</h1>
        <p className="mt-1 text-slate-500 font-medium">Monitoring academic performance across rural satellite schools</p>
      </header>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <GlassCard className="bg-green-600 border-none text-white p-8">
           <Users size={32} className="opacity-50 mb-4" />
           <p className="text-xs font-black uppercase tracking-widest text-green-100">Total Students</p>
           <h3 className="text-4xl font-black mt-1">{students.length}</h3>
        </GlassCard>
        <GlassCard className="p-8 border-none shadow-xl shadow-green-900/5">
           <TrendingUp size={32} className="text-green-600 mb-4" />
           <p className="text-xs font-black uppercase tracking-widest text-slate-400">Class Average</p>
           <h3 className="text-4xl font-black text-slate-800 mt-1">
             {results.length > 0 ? Math.round(results.reduce((acc, r) => acc + (r.score/r.total), 0) / results.length * 100) : 0}%
           </h3>
        </GlassCard>
        <GlassCard className="p-8 border-none shadow-xl shadow-green-900/5">
           <GraduationCap size={32} className="text-amber-600 mb-4" />
           <p className="text-xs font-black uppercase tracking-widest text-slate-400">Tests Completed</p>
           <h3 className="text-4xl font-black text-slate-800 mt-1">{results.length}</h3>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
           <GlassCard className="p-0 overflow-hidden border-none shadow-2xl shadow-green-900/5">
              <div className="p-6 border-b border-green-50 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
                 <h3 className="text-lg font-black text-slate-800">Student Directory</h3>
                 <div className="relative max-w-xs w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                    <input 
                      type="text" 
                      placeholder="Search students..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-slate-100 rounded-xl text-sm font-medium outline-none focus:border-green-300 transition-all"
                    />
                 </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-green-50/50">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-green-700">Student</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-green-700">Class</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-green-700">Completion</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-green-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-green-50">
                    {filteredStudents.map(student => (
                      <tr key={student.uid} className="hover:bg-green-50/20 transition-colors">
                        <td className="px-6 py-4">
                           <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center font-black text-slate-400">
                                {student.name[0]}
                              </div>
                              <p className="text-sm font-bold text-slate-800">{student.name}</p>
                           </div>
                        </td>
                        <td className="px-6 py-4 text-xs font-bold text-slate-400">{student.classLevel}</td>
                        <td className="px-6 py-4">
                           <div className="flex items-center gap-3">
                              <div className="h-2 w-24 rounded-full bg-slate-100 overflow-hidden">
                                 <div 
                                  className="h-full bg-green-500" 
                                  style={{ width: `${(student.completedLessons?.length / 10) * 100}%` }} 
                                 />
                              </div>
                              <span className="text-[10px] font-black text-slate-400">{student.completedLessons?.length} / 10</span>
                           </div>
                        </td>
                        <td className="px-6 py-4">
                           <button className="text-[10px] font-black uppercase text-green-600 hover:tracking-widest transition-all">View Details</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
           </GlassCard>
        </div>

        <div className="lg:col-span-4 space-y-6">
           <GlassCard className="border-none shadow-xl">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">Recent Activities</h3>
              <div className="space-y-4">
                 {results.slice(0, 5).map(result => (
                   <div key={result.id} className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 transition-all hover:bg-white hover:shadow-lg">
                      <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-green-600 shadow-sm shrink-0">
                         <GraduationCap size={16} />
                      </div>
                      <div className="flex-1 overflow-hidden">
                         <p className="text-xs font-bold text-slate-800 leading-tight">
                           {students.find(s => s.uid === result.userId)?.name || 'Student'} completed {result.testTitle}
                         </p>
                         <p className="text-[10px] text-slate-400 mt-1">{new Date(result.completedAt).toLocaleTimeString()}</p>
                      </div>
                      <div className="text-right">
                         <p className="text-xs font-black text-green-600">{result.score}/{result.total}</p>
                      </div>
                   </div>
                 ))}
                 {results.length === 0 && (
                   <p className="text-center py-8 text-xs font-bold text-slate-300 italic">No recent test completions</p>
                 )}
              </div>
           </GlassCard>

           <div className="rounded-3xl bg-amber-50 p-6 border border-amber-100">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-700 mb-4 flex items-center gap-2">
                <AlertCircle size={14} /> Attention Required
              </h4>
              <p className="text-xs font-bold text-amber-900/60 leading-relaxed">3 students haven't completed their weekly assessments for the current module. Consider sending a reminder.</p>
              <button className="mt-4 w-full py-2 bg-amber-200/50 rounded-xl text-[10px] font-black uppercase text-amber-800 tracking-widest hover:bg-amber-200 transition-all">Send Bulk Reminder</button>
           </div>
        </div>
      </div>
    </div>
  );
}
