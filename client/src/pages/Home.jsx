import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, ArrowRight, AlertCircle, Sparkles, Trophy, User, ArrowLeftRight } from 'lucide-react';
import { AVATAR_COLORS } from '../utils/constants';

export default function Home({ roomState, createRoom, joinRoom, errorMsg, setErrorMsg }) {
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const { user } = useAuth();

  const handleCreate = (e) => {
    e.preventDefault();
    setErrorMsg('');
    createRoom();
  };

  const handleJoin = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!roomCodeInput.trim()) {
      setErrorMsg('Please enter a 4-letter room code.');
      return;
    }
    joinRoom(roomCodeInput.trim().toUpperCase());
  };

  const getAvatarClass = (colorName) => {
    const col = AVATAR_COLORS.find(c => c.value === colorName);
    return col ? col.class : 'bg-indigo-600 text-white';
  };

  return (
    <div className="w-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center px-4 animate-float-slow">
      
      {/* Left Column: Hero Text & Short Stats */}
      <div className="md:col-span-7 text-center md:text-left space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm md:text-base font-semibold">
          <Sparkles size={16} className="animate-spin-slow" />
          Real-time Multiplayer Word Clash
        </div>
        
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
          Battle with Words,<br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
            Climb the Board.
          </span>
        </h1>
        
        <p className="text-slate-400 text-lg md:text-xl max-w-lg mx-auto md:mx-0">
          A lightning-fast vocabulary battleground. Create a private room, invite your friends, receive random letters, and build words against the clock!
        </p>

        {/* Feature List */}
        <div className="hidden md:grid grid-cols-3 gap-4 pt-4 text-center max-w-lg mx-auto md:mx-0">
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/40">
            <span className="text-2xl">⏱️</span>
            <p className="text-sm font-bold text-slate-200 mt-1">60s Timer</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/40">
            <span className="text-2xl">🔤</span>
            <p className="text-sm font-bold text-slate-200 mt-1">6 Letters</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/40">
            <span className="text-2xl">⚡</span>
            <p className="text-sm font-bold text-slate-200 mt-1">Live Scores</p>
          </div>
        </div>
      </div>

      {/* Right Column: Player Profile & Room Controller */}
      <div className="md:col-span-5 w-full">
        <div className="glass-panel p-6 md:p-8 space-y-6">
          
          {user && (
            <div className="flex items-center gap-3.5 bg-slate-950/50 p-4 rounded-2xl border border-slate-900">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-sm uppercase ${getAvatarClass(user.avatar)}`}>
                {user.username.slice(0, 2)}
              </div>
              <div>
                <p className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">Player Profiles</p>
                <h3 className="text-base md:text-lg font-black text-white">{user.username}</h3>
                <div className="flex items-center gap-3 text-xs text-slate-350 font-semibold mt-0.5">
                  <span className="flex items-center gap-0.5"><Trophy size={11} className="text-amber-400" /> {user.stats?.wins || 0} Wins</span>
                  <span>•</span>
                  <span>{user.stats?.gamesPlayed || 0} Games</span>
                </div>
              </div>
            </div>
          )}

          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">Enter the Battle</h2>
            <p className="text-slate-350 text-base mt-2 font-medium">Create a new arena room or join an active room</p>
          </div>

          {/* Global Error Banner */}
          {errorMsg && (
            <div className="flex items-center gap-2 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-base">
              <AlertCircle size={18} className="flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Room Controls */}
          <div className="space-y-4">
            
            {/* Create Room Button */}
            <button
              onClick={handleCreate}
              className="w-full relative group bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 active:scale-[0.98] text-white py-4 px-6 rounded-xl font-black text-base md:text-lg tracking-wide transition-all shadow-neon-primary flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              <span>Create Private Room</span>
            </button>

            <div className="flex items-center justify-center gap-3 py-1">
              <span className="h-px bg-slate-800 flex-grow"></span>
              <span className="text-sm font-extrabold uppercase tracking-wider text-slate-400">or</span>
              <span className="h-px bg-slate-800 flex-grow"></span>
            </div>

            {/* Join Room Form */}
            <form onSubmit={handleJoin} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter Code (e.g. ABCD)"
                value={roomCodeInput}
                onChange={(e) => {
                  setRoomCodeInput(e.target.value.toUpperCase().slice(0, 4));
                  if (errorMsg) setErrorMsg('');
                }}
                className="flex-grow bg-slate-950 border border-slate-800 text-white placeholder-slate-650 rounded-xl py-4 px-4 outline-none focus:border-brand-secondary/80 uppercase tracking-widest text-center text-base md:text-lg font-black"
              />
              <button
                type="submit"
                className="bg-slate-800 hover:bg-slate-700 active:scale-[0.98] border border-slate-700/60 hover:border-slate-600 text-slate-100 rounded-xl px-6 py-4 transition-all flex items-center justify-center shadow-glass"
              >
                <ArrowRight size={22} />
              </button>
            </form>

          </div>

        </div>
      </div>

    </div>
  );
}
