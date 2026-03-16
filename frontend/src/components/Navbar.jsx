import { Bell, Search, UserCircle, Menu, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useSearch } from '../context/useSearch';

const Navbar = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const { query, setQuery, clearQuery } = useSearch();

  const handleLogout = async () => {
     await logout();
     navigate('/login');
  }
  return (
    <header className="h-16 bg-zinc-950/60 backdrop-blur-lg border-b border-zinc-800/80 flex items-center justify-between px-4 sm:px-6 shadow-sm z-10 sticky top-0 transition-all">
      <div className="flex items-center">
        <button className="md:hidden text-zinc-400 hover:text-zinc-100 focus:outline-none mr-4 transition-colors">
          <Menu className="w-6 h-6" />
        </button>
        <div className="hidden sm:flex items-center bg-zinc-900/40 px-3 py-2 rounded-xl w-72 focus-within:ring-2 focus-within:ring-violet-500/50 focus-within:bg-zinc-900/80 transition-all duration-300 border border-zinc-800/80 shadow-inner group">
          <Search className="w-4 h-4 text-zinc-400 mr-2 group-focus-within:text-violet-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Search students by name..." 
            className="bg-transparent border-none outline-none text-sm w-full text-zinc-200 placeholder:text-zinc-500"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query.trim().length > 0 && (
            <button
              type="button"
              onClick={clearQuery}
              className="ml-2 p-1 rounded-md text-zinc-400 hover:text-rose-400 hover:bg-zinc-800/60 transition-colors"
              aria-label="Clear search"
              title="Clear"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      
      <div className="flex items-center space-x-3 sm:space-x-5">
        <button className="text-zinc-400 hover:text-violet-300 relative transition-colors p-2 rounded-full hover:bg-violet-500/10 hover:shadow-[0_0_15px_rgba(139,92,246,0.2)]">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full border border-zinc-950 pulse-glow-anim shadow-[0_0_8px_rgba(236,72,153,0.8)]"></span>
        </button>
        <div className="h-8 w-px bg-zinc-800/80"></div>
        <div className="group flex items-center space-x-2 text-zinc-200 cursor-pointer hover:bg-zinc-900/60 p-1.5 pr-3 rounded-full transition-all duration-300 border border-transparent hover:border-zinc-700/50 hover:shadow-[0_0_10px_rgba(255,255,255,0.05)]">
          <UserCircle className="w-8 h-8 text-violet-400 transition-transform duration-300 group-hover:scale-110 group-hover:text-fuchsia-400" />
          <div className="hidden sm:block text-left mr-2">
            <p className="text-sm font-medium leading-none text-zinc-100 truncate max-w-[120px] group-hover:text-white transition-colors">{user?.email || 'User'}</p>
            <p className="text-xs text-zinc-400 mt-1 capitalize group-hover:text-zinc-300 transition-colors">{role || 'Role'}</p>
          </div>
          <button onClick={handleLogout} className="text-zinc-500 hover:text-rose-400 transition-all duration-300 p-1.5 rounded-full hover:bg-rose-500/10 hover:rotate-12" title="Log out">
              <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
