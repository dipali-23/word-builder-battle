import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ProfileSkeleton } from '../components/LoadingSkeleton';
import { User, Award, ShieldAlert, Trophy, Calendar, Sparkles, BookOpen } from 'lucide-react';
import { AVATAR_COLORS } from '../utils/constants';

export default function Profile() {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await api.get('/game/profile');
        if (res.data.success) {
          setProfileData(res.data.profile);
        } else {
          setErrorMsg('Failed to load profile data.');
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('Failed to connect to the statistics server.');
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (errorMsg) {
    return (
      <div className="max-w-md mx-auto glass-panel p-6 text-center space-y-4">
        <ShieldAlert size={48} className="text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-white">Error</h2>
        <p className="text-slate-350">{errorMsg}</p>
      </div>
    );
  }

  const { username, avatar, createdAt, stats } = profileData;

  const getAvatarClass = (colorName) => {
    const col = AVATAR_COLORS.find(c => c.value === colorName);
    return col ? col.class : 'bg-indigo-600 text-white';
  };

  const formattedDate = new Date(createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 px-4 animate-float-slow">
      
      {/* Profile Header Hero */}
      <div className="glass-panel p-8 md:p-10 text-center relative overflow-hidden bg-gradient-to-b from-indigo-950/40 to-slate-950/60 rounded-3xl border-slate-800 shadow-2xl">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
        
        <div className="relative space-y-4">
          <div className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center font-black text-3xl uppercase border-4 border-slate-800 shadow-neon-primary ${getAvatarClass(avatar)}`}>
            {username.slice(0, 2)}
          </div>
          
          <div className="space-y-1.5">
            <h2 className="text-3xl md:text-4xl font-black text-white">{username}</h2>
            <div className="flex items-center justify-center gap-1.5 text-slate-400 text-sm font-semibold">
              <Calendar size={14} />
              <span>Joined on {formattedDate}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Detailed Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        
        {/* Games Played */}
        <div className="glass-panel p-5 text-center space-y-2 hover:border-slate-750 transition-all">
          <span className="text-slate-400 text-xs md:text-sm font-black uppercase tracking-wider block">Games Played</span>
          <span className="text-3xl font-black text-white block">{stats.gamesPlayed}</span>
        </div>

        {/* Wins */}
        <div className="glass-panel p-5 text-center space-y-2 hover:border-slate-750 transition-all border-amber-500/20">
          <div className="flex items-center justify-center gap-1 text-amber-400">
            <Trophy size={14} />
            <span className="text-xs md:text-sm font-black uppercase tracking-wider block">Total Wins</span>
          </div>
          <span className="text-3xl font-black text-amber-400 block">{stats.wins}</span>
        </div>

        {/* Highest Score */}
        <div className="glass-panel p-5 text-center space-y-2 hover:border-slate-750 transition-all border-indigo-500/20">
          <div className="flex items-center justify-center gap-1 text-indigo-400">
            <Award size={14} />
            <span className="text-xs md:text-sm font-black uppercase tracking-wider block">High Score</span>
          </div>
          <span className="text-3xl font-black text-indigo-400 block">{stats.highestScore} pts</span>
        </div>

        {/* Average Score */}
        <div className="glass-panel p-5 text-center space-y-2 hover:border-slate-750 transition-all">
          <span className="text-slate-400 text-xs md:text-sm font-black uppercase tracking-wider block">Avg Score</span>
          <span className="text-3xl font-black text-white block">{stats.averageScore} pts</span>
        </div>

        {/* Longest Word */}
        <div className="glass-panel p-5 text-center space-y-2 hover:border-slate-750 transition-all border-emerald-500/20 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-center gap-1 text-emerald-400">
            <BookOpen size={14} />
            <span className="text-xs md:text-sm font-black uppercase tracking-wider block">Longest Word</span>
          </div>
          <span className="text-xl md:text-2xl font-black text-emerald-400 truncate block uppercase tracking-wide">
            {stats.longestWord}
          </span>
        </div>

      </div>

      {/* Win Rate Panel */}
      <div className="glass-panel p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <h4 className="text-lg md:text-xl font-black text-white flex items-center gap-2 justify-center sm:justify-start">
            <Sparkles size={18} className="text-indigo-400" />
            Win Rate Ratio
          </h4>
          <p className="text-sm text-slate-350 font-semibold">Your win percentage relative to matches played</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-4xl font-black text-white">
              {stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0}%
            </span>
          </div>
          <div className="w-32 bg-slate-950 h-3.5 rounded-full overflow-hidden border border-slate-900">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full"
              style={{ width: `${stats.gamesPlayed > 0 ? (stats.wins / stats.gamesPlayed) * 100 : 0}%` }}
            ></div>
          </div>
        </div>
      </div>

    </div>
  );
}
