
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll } from 'framer-motion';
import { 
  Shield, Cpu, ArrowRight, Menu, X, CheckCircle2, 
  Sparkles, Bot, Layers, Rocket, Lock, LogOut, 
  User, Search, Plus, MessageSquare, History, UserPlus
} from 'lucide-react';
import { getGeminiResponse } from './services/geminiService';

interface ChatMessage {
  prompt: string;
  response: string;
  timestamp: number;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
}

const App: React.FC = () => {
  // Authentication States
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isVip, setIsVip] = useState(false);
  
  // App States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  // Chat History States
  const [sessions, setSessions] = useState<ChatSession[]>([
    { id: '1', title: 'Birinchi suhbat', messages: [] }
  ]);
  const [currentSessionId, setCurrentSessionId] = useState('1');

  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'raxmonov' && password === 'pyraxmonov') {
      setIsLoggedIn(true);
      setIsVip(true);
      setShowLoginModal(false);
    } else if (username && password) {
      setIsLoggedIn(true);
      setIsVip(false);
      setShowLoginModal(false);
    } else {
      setAuthError('Ma\'lumotlarni to\'liq kiriting!');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setIsVip(false);
    setUsername('');
    setPassword('');
  };

  const handleAskAI = async () => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    if (!prompt.trim()) return;

    const currentPrompt = prompt;
    setPrompt('');
    setIsLoading(true);
    
    const response = await getGeminiResponse(currentPrompt);
    
    if (response) {
      const newMessage: ChatMessage = {
        prompt: currentPrompt,
        response: response,
        timestamp: Date.now()
      };

      setSessions(prev => prev.map(s => {
        if (s.id === currentSessionId) {
          return {
            ...s,
            title: s.messages.length === 0 ? currentPrompt.slice(0, 30) + '...' : s.title,
            messages: [...s.messages, newMessage]
          };
        }
        return s;
      }));
    }
    setIsLoading(false);
  };

  const startNewChat = () => {
    const newId = Date.now().toString();
    const newSession: ChatSession = {
      id: newId,
      title: 'Yangi suhbat',
      messages: []
    };
    setSessions([newSession, ...sessions]);
    setCurrentSessionId(newId);
    setIsSidebarOpen(false);
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const currentChat = sessions.find(s => s.id === currentSessionId);

  return (
    <div className="min-h-screen bg-[#020205] text-white selection:bg-purple-500/30 font-sans">
      {/* Scroll Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600 to-pink-500 z-[110] origin-left"
        style={{ scaleX: scrollYProgress }}
      />

      {/* Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[120]"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 20 }}
              className="fixed left-0 top-0 bottom-0 w-[300px] bg-[#050508] border-r border-white/5 z-[130] p-6 flex flex-col"
            >
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-2">
                  <Rocket className="text-purple-500 w-6 h-6" />
                  <span className="font-black brand-font text-xl uppercase tracking-tighter">Lumina History</span>
                </div>
                <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-white/5 rounded-full"><X className="w-5 h-5" /></button>
              </div>

              <button 
                onClick={startNewChat}
                className="w-full flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all mb-6 group"
              >
                <Plus className="w-5 h-5 text-purple-500 group-hover:rotate-90 transition-transform" />
                <span className="font-bold text-sm uppercase tracking-widest">Yangi Chat</span>
              </button>

              <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar">
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <History className="w-3 h-3" /> Suhbatlar tarixi
                </div>
                {sessions.map((session) => (
                  <button 
                    key={session.id}
                    onClick={() => { setCurrentSessionId(session.id); setIsSidebarOpen(false); }}
                    className={`w-full text-left p-4 rounded-xl text-sm transition-all border ${currentSessionId === session.id ? 'bg-purple-500/10 border-purple-500/30 text-white' : 'border-transparent text-gray-400 hover:bg-white/5'}`}
                  >
                    <div className="flex items-center gap-3">
                      <MessageSquare className="w-4 h-4 opacity-50" />
                      <span className="truncate">{session.title}</span>
                    </div>
                  </button>
                ))}
              </div>

              {isLoggedIn && (
                <div className="mt-auto pt-6 border-t border-white/5">
                  <div className="flex items-center gap-4 p-4 glass rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center font-bold">
                      {username[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <div className="text-sm font-bold truncate">@{username}</div>
                      <div className="text-[10px] text-purple-400 font-bold uppercase tracking-widest">{isVip ? 'VIP User' : '5 kun trial'}</div>
                    </div>
                    <button onClick={handleLogout} className="text-red-400 hover:scale-110 transition-transform"><LogOut className="w-4 h-4" /></button>
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Header */}
      <nav className={`fixed top-0 w-full z-[100] transition-all duration-500 ${scrolled ? 'bg-[#020205]/80 backdrop-blur-xl border-b border-white/5 py-4' : 'bg-transparent py-8'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-3 glass rounded-xl hover:border-purple-500/50 transition-all"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-3 cursor-pointer group hidden sm:flex"
            >
              <span className="text-2xl font-black brand-font tracking-tighter uppercase">Lumina <span className="text-purple-500">Pro</span></span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollToSection('tizim')} className="text-sm font-medium text-gray-400 hover:text-white transition-all">AI Tizimi</button>
            <button onClick={() => scrollToSection('imkoniyatlar')} className="text-sm font-medium text-gray-400 hover:text-white transition-all">Yechimlar</button>
            <button onClick={() => scrollToSection('narxlar')} className="text-sm font-medium text-gray-400 hover:text-white transition-all">Narxlar</button>
            
            {isLoggedIn ? (
              <div onClick={() => setIsSidebarOpen(true)} className="flex items-center gap-4 cursor-pointer p-1 pr-4 glass rounded-full hover:border-purple-500/30 transition-all">
                <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-xs font-bold">
                  {username[0]?.toUpperCase()}
                </div>
                <span className="text-sm font-medium">@{username}</span>
              </div>
            ) : (
              <button onClick={() => { setIsRegisterMode(false); setShowLoginModal(true); }} className="px-6 py-2.5 bg-white text-black rounded-full font-bold text-sm hover:scale-105 shadow-lg transition-all active:scale-95">
                Kirish
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full hero-gradient pointer-events-none opacity-40" />
        
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full glass border-white/10 mb-8">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-300">Yangi foydalanuvchilar uchun 5 kun tekin</span>
            </div>
            
            <h1 className="text-6xl md:text-9xl font-black mb-8 leading-[0.9] brand-font tracking-tight uppercase">
              AI BIZNESINGIZNI <br />
              <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-pink-400 bg-clip-text text-transparent italic">YURITING</span>
            </h1>
            
            <p className="text-lg md:text-2xl text-gray-400 max-w-3xl mx-auto mb-12 leading-relaxed font-light">
              Lumina Pro - biznesni reja bilan boshlang va har bir qadamingizni AI yordamida aniqlashtiring.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button 
                onClick={() => isLoggedIn ? scrollToSection('tizim') : setShowLoginModal(true)}
                className="group relative w-full sm:w-auto px-10 py-5 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl font-bold text-lg hover:shadow-[0_0_40px_rgba(139,92,246,0.5)] transition-all active:scale-95"
              >
                <span className="relative z-10 flex items-center gap-3">
                  {isLoggedIn ? 'AI Yordamchi' : 'Hozir Boshlash'} <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
              <button 
                onClick={() => scrollToSection('imkoniyatlar')}
                className="w-full sm:w-auto px-10 py-5 glass rounded-2xl font-bold text-lg hover:bg-white/5 transition-all active:scale-95"
              >
                Qulayliklar
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* AI Center */}
      <section id="tizim" className="py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-black mb-6 brand-font uppercase">Biznes <span className="text-purple-500">Miyangiz</span></h2>
            <p className="text-gray-400 max-w-2xl mx-auto">Tizim har qanday biznes rejangizni tahlil qilib, eng optimal yo'lni ko'rsatadi.</p>
          </div>

          <div className="glass rounded-[3rem] p-4 md:p-8 border-white/10 flex flex-col h-[600px]">
             <div className="flex-1 overflow-y-auto mb-6 space-y-4 p-4 custom-scrollbar">
                {currentChat?.messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 opacity-50 space-y-4">
                    <Bot className="w-16 h-16" />
                    <p>Suhbatni boshlash uchun savol bering...</p>
                  </div>
                ) : (
                  currentChat?.messages.map((msg, i) => (
                    <div key={i} className="space-y-4">
                      <div className="flex justify-end">
                        <div className="max-w-[80%] bg-purple-600 p-4 rounded-2xl rounded-tr-none text-sm font-medium">
                          {msg.prompt}
                        </div>
                      </div>
                      <div className="flex justify-start">
                        <div className="max-w-[80%] glass p-6 rounded-2xl rounded-tl-none border-purple-500/20 text-sm leading-relaxed">
                          <div className="flex items-center gap-2 mb-2 text-purple-400 font-bold text-[10px] uppercase tracking-widest">
                            <Sparkles className="w-3 h-3" /> Lumina AI
                          </div>
                          {msg.response}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                {isLoading && (
                  <div className="flex justify-start animate-pulse">
                    <div className="glass p-4 rounded-2xl flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}
             </div>

             <div className="relative">
                <input 
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
                  placeholder={isLoggedIn ? "Biznesingiz haqida so'rang..." : "Boshlash uchun kiring..."}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 pr-32 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-lg"
                  disabled={!isLoggedIn || isLoading}
                />
                <button 
                  onClick={handleAskAI}
                  disabled={isLoading || !isLoggedIn}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-3 bg-white text-black rounded-xl font-bold hover:scale-105 transition-all disabled:opacity-50"
                >
                  {isLoading ? '...' : <ArrowRight className="w-5 h-5" />}
                </button>
             </div>
          </div>
        </div>
      </section>

      {/* Solutions Grid */}
      <section id="imkoniyatlar" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-black brand-font uppercase tracking-tighter tracking-widest">Biznes <span className="text-blue-500">Qulayliklar</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-10 glass rounded-[3rem] group hover:border-purple-500/50 transition-all duration-500">
               <Cpu className="w-12 h-12 mb-6 text-purple-500" />
               <h3 className="text-2xl font-bold mb-4">Strategik Rejalash</h3>
               <p className="text-gray-400 group-hover:text-white/80">Har qanday g'oyani real biznes modelga aylantirish.</p>
            </div>
            <div className="p-10 glass rounded-[3rem] group hover:border-blue-500/50 transition-all duration-500">
               <Shield className="w-12 h-12 mb-6 text-blue-500" />
               <h3 className="text-2xl font-bold mb-4">Risk Tahlili</h3>
               <p className="text-gray-400 group-hover:text-white/80">Kutilmagan xavflarni oldindan aniqlash tizimi.</p>
            </div>
            <div className="p-10 glass rounded-[3rem] group hover:border-pink-500/50 transition-all duration-500">
               <Layers className="w-12 h-12 mb-6 text-pink-500" />
               <h3 className="text-2xl font-bold mb-4">Masshtablash</h3>
               <p className="text-gray-400 group-hover:text-white/80">Kichik loyihani katta biznesga aylantirish yo'riqnomasi.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Auth Modal */}
      <AnimatePresence>
        {showLoginModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-md glass p-10 rounded-[2.5rem] border-white/10"
            >
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  {isRegisterMode ? <UserPlus className="text-purple-500" /> : <Lock className="text-purple-500" />}
                  <h3 className="text-2xl font-bold">{isRegisterMode ? 'Ro\'yxatdan o\'tish' : 'Tizimga kirish'}</h3>
                </div>
                <button onClick={() => setShowLoginModal(false)} className="p-2 hover:bg-white/5 rounded-full"><X /></button>
              </div>

              <form onSubmit={handleAuth} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Username</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input 
                      type="text" 
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-12 py-4 focus:ring-2 focus:ring-purple-500/50 outline-none text-sm"
                      placeholder="Masalan: raxmonov"
                      autoFocus
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-12 py-4 focus:ring-2 focus:ring-purple-500/50 outline-none text-sm"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {authError && <p className="text-red-400 text-xs text-center font-medium">{authError}</p>}

                <button type="submit" className="w-full py-5 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl font-bold text-lg hover:shadow-lg transition-all active:scale-95">
                  {isRegisterMode ? 'Yaratish' : 'Kirish'}
                </button>
                
                <div className="text-center">
                  <button 
                    type="button"
                    onClick={() => setIsRegisterMode(!isRegisterMode)}
                    className="text-xs text-gray-400 hover:text-purple-400 transition-colors"
                  >
                    {isRegisterMode ? 'Akkauntingiz bormi? Kirish' : 'Akkauntingiz yo\'qmi? Ro\'yxatdan o\'ting'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(139, 92, 246, 0.2);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default App;
