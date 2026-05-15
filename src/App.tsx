/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { auth, signInWithGoogle } from './lib/firebase';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import ResumeBuilder from './components/ResumeBuilder';
import { FileText, LogIn, LogOut, Sparkles, Plus, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ResumeData } from './types';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { db } from './lib/firebase';

const INITIAL_RESUME: Partial<ResumeData> = {
  title: "My Resume",
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
  },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  languages: [],
  templateId: "modern"
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [activeResume, setActiveResume] = useState<ResumeData | null>(null);
  const [view, setView] = useState<'dashboard' | 'builder'>('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        fetchResumes(u.uid);
      } else {
        setResumes([]);
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  const fetchResumes = async (userId: string) => {
    try {
      const q = query(collection(db, "resumes"), where("userId", "==", userId));
      const querySnapshot = await getDocs(q);
      const fetchedResumes = querySnapshot.docs.map(doc => ({
        ...doc.data(),
        resumeId: doc.id
      } as ResumeData));
      setResumes(fetchedResumes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createNewResume = async () => {
    if (!user) return;
    const newResumeData = {
      ...INITIAL_RESUME,
      userId: user.uid,
      updatedAt: new Date().toISOString()
    };
    
    try {
      const docRef = await addDoc(collection(db, "resumes"), newResumeData);
      const newResume = { ...newResumeData, resumeId: docRef.id } as ResumeData;
      setResumes(prev => [newResume, ...prev]);
      setActiveResume(newResume);
      setView('builder');
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 font-sans">
        <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-stone-900 selection:bg-stone-200">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#FDFCFB]/80 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => setView('dashboard')}
          >
            <div className="w-8 h-8 bg-stone-900 rounded-lg flex items-center justify-center transition-transform group-hover:rotate-12">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif italic text-xl tracking-tight">ResumeCraft AI</span>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <div className="hidden md:block text-right">
                  <p className="text-sm font-medium leading-none">{user.displayName}</p>
                  <p className="text-xs text-stone-400">{user.email}</p>
                </div>
                <button 
                  onClick={() => signOut(auth)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-stone-500 hover:text-stone-900 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </>
            ) : (
              <button 
                onClick={signInWithGoogle}
                className="flex items-center gap-2 px-4 py-2 bg-stone-900 text-white rounded-full text-sm font-medium hover:bg-stone-800 transition-all hover:scale-105"
              >
                <LogIn className="w-4 h-4" />
                Sign In with Google
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {!user ? (
            <motion.div 
              key="hero"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-20"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-stone-100 rounded-full text-xs font-semibold text-stone-500 uppercase tracking-widest mb-6">
                <Sparkles className="w-3 h-3" />
                AI-Powered Resume Builder
              </div>
              <h1 className="text-6xl md:text-8xl font-serif italic mb-8 leading-[0.9] tracking-tighter">
                Craft your<br />future story.
              </h1>
              <p className="max-w-xl mx-auto text-lg text-stone-500 mb-12 font-sans font-medium">
                Professional, AI-optimized resumes that tell your unique story. 
                Built for modern careers with elegant, editorial-grade designs.
              </p>
              <button 
                onClick={signInWithGoogle}
                className="px-10 py-4 bg-stone-900 text-white rounded-full text-lg font-medium hover:bg-stone-800 transition-all hover:scale-105 shadow-xl shadow-stone-200"
              >
                Get Started for Free
              </button>
            </motion.div>
          ) : view === 'dashboard' ? (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex items-center justify-between mb-12">
                <div>
                  <h2 className="text-3xl font-serif italic">Welcome back, {user.displayName?.split(' ')[0]}</h2>
                  <p className="text-stone-400">Continue where you left off or start fresh.</p>
                </div>
                <button 
                  onClick={createNewResume}
                  className="flex items-center gap-2 px-6 py-3 bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  Create New
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {resumes.map(resume => (
                  <motion.div 
                    key={resume.resumeId}
                    whileHover={{ y: -5 }}
                    className="group relative cursor-pointer"
                    onClick={() => {
                      setActiveResume(resume);
                      setView('builder');
                    }}
                  >
                    <div className="aspect-[3/4] bg-white border border-stone-200 rounded-xl overflow-hidden mb-3 p-4 shadow-sm group-hover:shadow-md transition-all">
                      <div className="h-full bg-stone-50 rounded border border-dashed border-stone-200 flex flex-col p-4">
                        <div className="w-1/2 h-2 bg-stone-200 rounded mb-2" />
                        <div className="w-1/3 h-1 bg-stone-100 rounded mb-1" />
                        <div className="w-full h-1 bg-stone-100 rounded mb-1 mt-4" />
                        <div className="w-full h-1 bg-stone-100 rounded mb-1" />
                        <div className="w-full h-1 bg-stone-100 rounded mb-1" />
                      </div>
                    </div>
                    <h3 className="font-sans font-semibold text-stone-900">{resume.title}</h3>
                    <p className="text-xs text-stone-400">Updated {new Date(resume.updatedAt).toLocaleDateString()}</p>
                  </motion.div>
                ))}
                
                {resumes.length === 0 && (
                  <div className="col-span-full py-20 text-center border-2 border-dashed border-stone-200 rounded-2xl bg-stone-50/50">
                    <p className="text-stone-400 font-sans font-medium">No resumes yet. Start by creating one!</p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <ResumeBuilder 
              resume={activeResume!} 
              onClose={() => setView('dashboard')} 
              onUpdate={fetchResumes}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-stone-100">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-stone-400 text-sm font-medium">
            © {new Date().getFullYear()} ResumeCraft AI. All rights reserved.
          </p>
          <a 
            href="https://instagram.com/_rahul18x" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-stone-100 rounded-full text-stone-600 text-xs font-bold hover:bg-stone-200 transition-all hover:scale-105"
          >
            created by _rahul18x
          </a>
        </div>
      </footer>
    </div>
  );
}
