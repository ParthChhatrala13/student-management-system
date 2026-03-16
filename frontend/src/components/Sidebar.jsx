import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, UserRound, BookOpen, GraduationCap, FileCheck, Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { role } = useAuth();

  const isActive = (path) => {
    return location.pathname === path
      ? 'bg-zinc-800/60 text-white border-l-4 border-violet-500 shadow-[inset_4px_0_15px_rgba(139,92,246,0.2)]'
      : 'text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-100 border-l-4 border-transparent';
  };

  return (
    <div className="w-64 bg-zinc-950/80 backdrop-blur-xl text-white h-screen flex flex-col flex-shrink-0 border-r border-zinc-800/80 transition-all duration-300 hidden md:flex">
      <div className="h-16 flex items-center justify-center border-b border-zinc-800/80 relative overflow-hidden">
        {/* Subtle background glow for logo area */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-violet-600/10 via-fuchsia-600/10 to-transparent"></div>
        
        <h1 className="text-xl font-bold tracking-wider flex items-center group select-none relative z-10 w-full px-6">
          <div className="relative w-8 h-8 mr-3">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-lg blur opacity-60 group-hover:opacity-100 transition-opacity duration-300 animate-pulse"></div>
            <span className="relative w-8 h-8 bg-zinc-900 border border-zinc-700/50 rounded-lg flex items-center justify-center text-white shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
              <Layers className="w-5 h-5 text-fuchsia-400" />
            </span>
          </div>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400 transition-all duration-300 group-hover:tracking-widest">
            Aura
          </span>
          <span className="text-zinc-300 ml-1">Admin</span>
        </h1>
      </div>
      
      <nav className="flex-1 py-6 overflow-y-auto">
        <div className="px-6 mb-3 text-xs font-semibold text-zinc-500 uppercase tracking-widest">
          Main Menu
        </div>
        <ul className="space-y-1 mt-2">
          <li>
            <Link to="/" className={`group flex items-center px-6 py-3 transition-all duration-300 ${isActive('/')}`}>
              <LayoutDashboard className={`w-5 h-5 mr-3 transition-all duration-300 ${location.pathname === '/' ? 'text-violet-400 scale-110' : 'group-hover:text-violet-400 group-hover:scale-110'}`} />
              <span className="font-medium">Dashboard</span>
            </Link>
          </li>
          
          {/* Admin vs Student Links */}
          {role === 'admin' && (
            <li>
              <Link to="/students" className={`group flex items-center px-6 py-3 transition-all duration-300 ${isActive('/students')}`}>
                <UserRound className={`w-5 h-5 mr-3 transition-all duration-300 ${location.pathname === '/students' ? 'text-pink-400 scale-110' : 'group-hover:text-pink-400 group-hover:scale-110'}`} />
                <span className="font-medium">Students</span>
              </Link>
            </li>
          )}
          
          <li>
            <Link to="/courses" className={`group flex items-center px-6 py-3 transition-all duration-300 ${isActive('/courses')}`}>
              <BookOpen className={`w-5 h-5 mr-3 transition-all duration-300 ${location.pathname === '/courses' ? 'text-cyan-400 scale-110' : 'group-hover:text-cyan-400 group-hover:scale-110'}`} />
              <span className="font-medium">Courses</span>
            </Link>
          </li>
          <li>
            <Link to="/enrollments" className={`group flex items-center px-6 py-3 transition-all duration-300 ${isActive('/enrollments')}`}>
              <GraduationCap className={`w-5 h-5 mr-3 transition-all duration-300 ${location.pathname === '/enrollments' ? 'text-emerald-400 scale-110' : 'group-hover:text-emerald-400 group-hover:scale-110'}`} />
              <span className="font-medium">Enrollments</span>
            </Link>
          </li>
          <li>
            <Link to="/grades" className={`group flex items-center px-6 py-3 transition-all duration-300 ${isActive('/grades')}`}>
              <FileCheck className={`w-5 h-5 mr-3 transition-all duration-300 ${location.pathname === '/grades' ? 'text-amber-400 scale-110' : 'group-hover:text-amber-400 group-hover:scale-110'}`} />
              <span className="font-medium">Grades</span>
            </Link>
          </li>
        </ul>
      </nav>
      
      <div className="p-4 border-t border-zinc-800/80 text-xs text-zinc-500 text-center bg-zinc-950/50 backdrop-blur-sm">
        <div className="flex items-center justify-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 pulse-glow-anim"></div>
          <span>System Online</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
