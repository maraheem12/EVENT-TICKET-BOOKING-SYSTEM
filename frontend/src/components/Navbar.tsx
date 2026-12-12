import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Calendar, LogOut, ShieldCheck, Ticket, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = (path: string) => {
    const isActive = location.pathname === path;
    return `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#F8FAFC] text-[#1D4ED8] border border-[#E2E8F0]'
        : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
    }`;
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/events" className="flex items-center gap-2 text-[#0F172A] font-semibold tracking-tight">
            <span className="w-7 h-7 rounded-md bg-[#1D4ED8] text-white inline-flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </span>
            <span className="text-base">EventBook</span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link to="/events" className={navLinkClass('/events')}>
              <Calendar className="w-4 h-4" />
              <span>Events</span>
            </Link>
            <Link to="/bookings" className={navLinkClass('/bookings')}>
              <Ticket className="w-4 h-4" />
              <span>My Bookings</span>
            </Link>
            {user.role === 'ADMIN' && (
              <Link to="/admin" className={navLinkClass('/admin')}>
                <ShieldCheck className="w-4 h-4" />
                <span>Admin</span>
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#E2E8F0]">
            <UserIcon className="w-3.5 h-3.5 text-[#475569]" />
            <span className="text-xs font-medium text-[#0F172A]">{user.name}</span>
            <span
              className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                user.role === 'ADMIN'
                  ? 'bg-indigo-50 text-[#1D4ED8] border border-indigo-200'
                  : 'bg-slate-100 text-[#475569]'
              }`}
            >
              {user.role}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-md transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

