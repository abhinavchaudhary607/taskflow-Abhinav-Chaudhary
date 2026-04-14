import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, ChevronRight, Sun, Moon, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const DARK_MODE_KEY = 'pm_dark_mode';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { projects } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem(DARK_MODE_KEY) === 'true';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(DARK_MODE_KEY, String(darkMode));
  }, [darkMode]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const pathParts = location.pathname.split('/').filter(Boolean);
  const isProjectDetail = pathParts[0] === 'projects' && pathParts[1];
  const currentProject = isProjectDetail
    ? projects.find(p => p.id === pathParts[1])
    : null;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            to="/projects"
            className="flex items-center gap-2 text-slate-900 dark:text-slate-100 hover:opacity-80 transition-opacity shrink-0"
          >
            <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <LayoutDashboard className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-sm hidden sm:block">ProjectFlow</span>
          </Link>

          {isProjectDetail && currentProject && (
            <div className="flex items-center gap-1.5 min-w-0">
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
              <Link
                to="/projects"
                className="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors hidden sm:block"
              >
                Projects
              </Link>
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0 hidden sm:block" />
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: currentProject.color }}
                />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate max-w-[140px] sm:max-w-[200px]">
                  {currentProject.name}
                </span>
              </div>
            </div>
          )}

          {!isProjectDetail && location.pathname === '/projects' && (
            <div className="flex items-center gap-1.5">
              <ChevronRight className="h-4 w-4 text-slate-400" />
              <span className="text-sm text-slate-600 dark:text-slate-400 hidden sm:block">Projects</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setDarkMode(d => !d)}
            className="h-9 w-9 rounded-md flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2.5 h-9 pl-2 pr-3 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <div
                    className="h-7 w-7 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                    style={{ backgroundColor: user.color }}
                  >
                    {user.initials}
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200 hidden sm:block max-w-[120px] truncate">
                    {user.name}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-slate-900 dark:text-slate-100">{user.name}</span>
                    <span className="text-xs font-normal text-slate-500">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600 cursor-pointer">
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <button
            className="sm:hidden h-9 w-9 flex items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            onClick={() => setMobileMenuOpen(o => !o)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex flex-col gap-1">
          <Link
            to="/projects"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <LayoutDashboard className="h-4 w-4" />
            All Projects
          </Link>
        </div>
      )}
    </header>
  );
}
