import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Trophy, History, LogOut, ChevronDown } from 'lucide-react';
import { AVATAR_COLORS } from '../utils/constants';

export default function Navbar({ roomState, leaveRoom }) {
  const { user, logout, isAuthenticated } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogoutClick = () => {
    setDropdownOpen(false);
    
    // If user is currently in a room, prompt them or leave the room first
    if (roomState) {
      leaveRoom();
    }
    
    logout();
    navigate('/login');
  };

  const getAvatarClass = (colorName) => {
    const col = AVATAR_COLORS.find(c => c.value === colorName);
    return col ? col.class : 'bg-indigo-600 text-white';
  };

  return (
    <header className="bg-slate-950/60 backdrop-blur-md border-b border-slate-900 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 cursor-pointer">
          <span className="text-2xl md:text-3xl">✏️</span>
          <span className="font-extrabold text-xl md:text-2xl tracking-wider bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent glow-indigo">
            WORD BATTLE
          </span>
        </Link>

        {/* Navigation Links */}
        {isAuthenticated && (
          <nav className="hidden sm:flex items-center gap-6 text-base font-bold text-slate-350">
            <Link to="/" className="hover:text-white transition-colors">Play</Link>
            <Link to="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link>
            <Link to="/matches" className="hover:text-white transition-colors">Match History</Link>
          </nav>
        )}

        {/* User Actions / Auth Button */}
        <div className="flex items-center gap-4">
          {isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all active:scale-[0.98]"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs uppercase ${getAvatarClass(user.avatar)}`}>
                  {user.username.slice(0, 2)}
                </div>
                <span className="hidden md:inline text-sm font-bold text-slate-200">
                  {user.username}
                </span>
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              {/* Profile Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-2 py-1.5 space-y-1 animate-float-slow">
                  <div className="px-3 py-2 border-b border-slate-800/80 mb-1">
                    <p className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">Signed in as</p>
                    <p className="text-sm font-black text-white truncate">{user.username}</p>
                  </div>
                  
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-sm font-bold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <User size={16} />
                    My Profile
                  </Link>

                  <Link
                    to="/leaderboard"
                    onClick={() => setDropdownOpen(false)}
                    className="flex sm:hidden items-center gap-2.5 px-3 py-2 text-sm font-bold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <Trophy size={16} />
                    Leaderboard
                  </Link>

                  <Link
                    to="/matches"
                    onClick={() => setDropdownOpen(false)}
                    className="flex sm:hidden items-center gap-2.5 px-3 py-2 text-sm font-bold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <History size={16} />
                    Match History
                  </Link>

                  <button
                    onClick={handleLogoutClick}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-bold text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors text-left"
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-all shadow-neon-primary"
            >
              Sign In
            </Link>
          )}
        </div>

      </div>
    </header>
  );
}
