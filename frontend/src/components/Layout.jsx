import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { SearchProvider } from '../context/SearchProvider';

const Layout = () => {
  return (
    <SearchProvider>
      <div className="flex h-screen bg-transparent text-zinc-100 font-sans overflow-hidden selection:bg-violet-500/40 selection:text-white">
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-hidden w-full relative">
          <Navbar />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scroll-smooth will-change-scroll">
            <div className="mx-auto max-w-7xl animate-in fade-in duration-700 slide-in-from-bottom-8">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </SearchProvider>
  );
};

export default Layout;
