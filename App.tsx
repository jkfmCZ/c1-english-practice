import React, { useState, useEffect } from 'react';
import { AppMode } from './types';
import { WritingModule } from './components/WritingModule';
import { UseOfEnglishModule } from './components/UseOfEnglishModule';
import { ReadingModule } from './components/ReadingModule';
import { VocabModule } from './components/VocabModule';
import { QuickSession } from './components/QuickSession';

const App: React.FC = () => {
  // Login State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // App State
  const [mode, setMode] = useState<AppMode>(AppMode.DASHBOARD);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Safely access the injected environment variables
    const env = (window as any).process?.env || {};
    
    // 1. Check legacy single user
    const singleUser = env.APP_USER;
    const singlePass = env.APP_PASS;
    if (singleUser && username === singleUser && password === singlePass) {
      setIsAuthenticated(true);
      setLoginError("");
      return;
    }

    // 2. Check multi-user list (format: "user1:pass1,user2:pass2")
    const usersList = env.APP_USERS || "";
    if (usersList) {
      const pairs = usersList.split(',');
      const match = pairs.some((pair: string) => {
        const parts = pair.split(':');
        if (parts.length < 2) return false;
        
        const u = parts[0].trim();
        const p = parts[1].trim();
        
        return u === username && p === password;
      });

      if (match) {
        setIsAuthenticated(true);
        setLoginError("");
        return;
      }
    }

    setLoginError("Invalid credentials");
  };

  const handleNavClick = (newMode: AppMode) => {
    setMode(newMode);
    setSidebarOpen(false); // Close sidebar on mobile on selection
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-200">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent">
              C1 Master
            </h1>
            <p className="text-slate-500 mt-2">Please log in to continue</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Username</label>
              <input 
                type="text" 
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full p-3 bg-white text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Enter username"
                style={{ backgroundColor: 'white', color: '#0f172a' }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full p-3 bg-white text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Enter password"
                style={{ backgroundColor: 'white', color: '#0f172a' }}
              />
            </div>
            {loginError && (
              <p className="text-red-500 text-sm text-center font-medium">{loginError}</p>
            )}
            <button 
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95"
            >
              Access App
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-800 font-sans overflow-hidden">
      
      {/* Mobile Header */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center z-30 relative shadow-md">
        <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
          C1 English Master
        </h1>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 focus:outline-none text-white">
          {sidebarOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          )}
        </button>
      </div>

      {/* Sidebar Navigation - Responsive Overlay */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white flex flex-col transform transition-transform duration-300 ease-in-out shadow-2xl
        md:relative md:translate-x-0 md:shadow-none
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-slate-800 hidden md:block">
          <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent cursor-pointer" onClick={() => handleNavClick(AppMode.DASHBOARD)}>
            C1 English Master
          </h1>
          <p className="text-xs text-slate-400 mt-1">Gemini Powered Prep</p>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-16 md:mt-0">
          <NavItem 
            active={mode === AppMode.DASHBOARD} 
            onClick={() => handleNavClick(AppMode.DASHBOARD)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>}
            label="Dashboard"
          />
          <div className="pt-4 pb-2 px-2 text-xs font-bold text-slate-500 uppercase">Study Modules</div>
          <NavItem 
            active={mode === AppMode.USE_OF_ENGLISH} 
            onClick={() => handleNavClick(AppMode.USE_OF_ENGLISH)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>}
            label="Use of English"
          />
          <NavItem 
            active={mode === AppMode.READING} 
            onClick={() => handleNavClick(AppMode.READING)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>}
            label="Reading"
          />
          <NavItem 
            active={mode === AppMode.WRITING} 
            onClick={() => handleNavClick(AppMode.WRITING)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>}
            label="Writing Coach"
          />
          <NavItem 
            active={mode === AppMode.VOCABULARY} 
            onClick={() => handleNavClick(AppMode.VOCABULARY)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.778 0-2.675-2.154-1.415-3.414l5-5A2 2 0 009 4h-.172z" /></svg>}
            label="Vocabulary"
          />
          
          <div className="pt-6 mt-4 border-t border-slate-800">
             <button
               onClick={() => handleNavClick(AppMode.QUICK_DRILL)}
               className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${
                 mode === AppMode.QUICK_DRILL 
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg' 
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
               }`}
             >
                <span className="p-1 bg-white/20 rounded-full">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </span>
                <span className="font-bold">Quick 20m Drill</span>
             </button>
             <p className="text-xs text-slate-500 text-center mt-2">Perfect for short breaks</p>
          </div>
        </nav>
        
        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
           Logged in as <span className="text-slate-300">{username}</span>
           <button onClick={() => setIsAuthenticated(false)} className="block w-full mt-2 text-red-400 hover:text-red-300">Sign Out</button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-[calc(100vh-64px)] md:h-screen overflow-hidden relative">
         <div className="flex-1 overflow-hidden p-4 md:p-6 lg:p-8">
            {mode === AppMode.DASHBOARD && (
              <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-20 overflow-y-auto h-full">
                <div className="bg-gradient-to-r from-indigo-600 to-cyan-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                   <div className="relative z-10">
                     <h2 className="text-3xl font-bold mb-2">Welcome back, {username}!</h2>
                     <p className="opacity-90 max-w-lg">Ready to master C1 Advanced? Choose a module from the sidebar or start a quick drill if you're short on time.</p>
                     <button 
                       onClick={() => handleNavClick(AppMode.QUICK_DRILL)}
                       className="mt-6 bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-colors shadow-lg flex items-center gap-2"
                     >
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                       Start 20m Session
                     </button>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   <DashboardCard 
                      title="Use of English" 
                      desc="Master Part 1-4 grammar and vocab tasks" 
                      color="bg-emerald-500"
                      onClick={() => handleNavClick(AppMode.USE_OF_ENGLISH)}
                   />
                   <DashboardCard 
                      title="Reading" 
                      desc="Complex text analysis with explanations" 
                      color="bg-purple-500"
                      onClick={() => handleNavClick(AppMode.READING)}
                   />
                   <DashboardCard 
                      title="Writing Coach" 
                      desc="Get AI feedback on Essays and Reports" 
                      color="bg-pink-500"
                      onClick={() => handleNavClick(AppMode.WRITING)}
                   />
                </div>
              </div>
            )}

            {mode === AppMode.USE_OF_ENGLISH && <UseOfEnglishModule />}
            {mode === AppMode.READING && <ReadingModule />}
            {mode === AppMode.WRITING && <WritingModule />}
            {mode === AppMode.VOCABULARY && <VocabModule />}
            {mode === AppMode.QUICK_DRILL && <QuickSession onExit={() => setMode(AppMode.DASHBOARD)} />}
         </div>
      </main>
    </div>
  );
};

// UI Components
const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${
      active 
       ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
       : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    <span className={`p-1 rounded-lg ${active ? 'bg-white/20' : ''}`}>{icon}</span>
    <span className="font-medium">{label}</span>
  </button>
);

const DashboardCard: React.FC<{ title: string; desc: string; color: string; onClick: () => void }> = ({ title, desc, color, onClick }) => (
  <div 
    onClick={onClick}
    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group"
  >
    <div className={`w-12 h-12 ${color} rounded-xl mb-4 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
    </div>
    <h3 className="text-xl font-bold text-slate-800 mb-1">{title}</h3>
    <p className="text-slate-500 text-sm">{desc}</p>
  </div>
);

export default App;
