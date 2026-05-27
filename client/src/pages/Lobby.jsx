import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, Crown, Copy, Check, Play, AlertCircle, Loader2, LogOut } from 'lucide-react';
import { AVATAR_COLORS } from '../utils/constants';

export default function Lobby({ roomState, leaveRoom, startGame, errorMsg, setErrorMsg }) {
  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);
  const { user } = useAuth();

  const handleCopyCode = () => {
    if (roomState) {
      navigator.clipboard.writeText(roomState.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleStartGame = () => {
    setErrorMsg('');
    setStarting(true);
    
    startGame((res) => {
      setStarting(false);
      if (!res.success) {
        setErrorMsg(res.error || 'Failed to start game.');
      }
    });
  };

  const getAvatarClass = (colorName) => {
    const col = AVATAR_COLORS.find(c => c.value === colorName);
    return col ? col.class : 'bg-indigo-600 text-white';
  };

  if (!roomState || !user) return null;

  const currentSocketPlayer = roomState.players.find((p) => p.userId === user.id);
  const isHost = currentSocketPlayer?.isHost;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8 px-4 animate-float-slow">
      
      {/* Top Room Banner */}
      <div className="glass-panel p-6 md:p-10 text-center space-y-6">
        <div className="space-y-2">
          <span className="text-base font-extrabold uppercase tracking-wider text-indigo-400 block">Room Code</span>
          <div className="flex items-center justify-center gap-4">
            <h2 className="text-5xl md:text-6xl font-black tracking-widest text-white glow-indigo">
              {roomState.code}
            </h2>
            <button
              onClick={handleCopyCode}
              className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-700/60 transition-all text-slate-300 hover:text-white"
              title="Copy room code"
            >
              {copied ? <Check size={22} className="text-brand-accent" /> : <Copy size={22} />}
            </button>
          </div>
        </div>

        <p className="text-slate-250 text-base md:text-lg max-w-md mx-auto">
          Share this room code with your friends! They can join from the main menu using this code.
        </p>
      </div>

      {/* Connected Players List */}
      <div className="glass-panel p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5 text-lg md:text-xl font-extrabold text-slate-100">
            <Users size={22} className="text-indigo-400" />
            <span>Connected Players ({roomState.players.length})</span>
          </div>
          <button
            onClick={() => leaveRoom()}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors text-xs font-extrabold uppercase tracking-wider"
          >
            <LogOut size={13} />
            Leave Room
          </button>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-base">
            <AlertCircle size={18} className="flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roomState.players.map((player) => {
            const isSelf = player.userId === user.id;
            const isOffline = !player.active;

            return (
              <div
                key={player.userId}
                className={`flex items-center justify-between px-5 py-4 rounded-2xl transition-all border ${
                  isSelf
                    ? 'bg-slate-800/80 border-indigo-500/40 shadow-neon-primary'
                    : isOffline
                    ? 'bg-slate-950/20 border-slate-900/80 opacity-50'
                    : 'bg-slate-900/30 border-slate-800 hover:border-slate-750'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm uppercase ${getAvatarClass(player.avatar)}`}
                  >
                    {player.name.slice(0, 2)}
                  </div>
                  <div>
                    <span
                      className={`font-bold text-base md:text-lg block ${
                        isSelf ? 'text-white' : 'text-slate-350'
                      }`}
                    >
                      {player.name} {isSelf && <span className="text-xs text-indigo-450 font-black">(You)</span>}
                    </span>
                    {isOffline && (
                      <span className="text-[10px] text-red-400 font-extrabold uppercase tracking-wide animate-pulse">
                        Offline (Reconnecting...)
                      </span>
                    )}
                  </div>
                </div>

                {player.isHost && (
                  <span className="flex items-center gap-1 text-xs md:text-sm uppercase font-extrabold tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
                    <Crown size={12} />
                    Host
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Footer Button */}
      <div className="flex justify-center pt-2">
        {isHost ? (
          <button
            onClick={handleStartGame}
            disabled={starting || roomState.players.length < 1}
            className="relative group bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white py-4 px-10 rounded-2xl font-black tracking-wider text-base md:text-lg transition-all active:scale-[0.98] shadow-neon-secondary flex items-center gap-3"
          >
            {starting ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Play size={20} fill="white" />
            )}
            {starting ? 'Initializing Battle...' : 'Start Battle Now'}
          </button>
        ) : (
          <div className="flex items-center gap-3 text-slate-250 text-base md:text-lg font-bold py-4 px-8 rounded-2xl bg-slate-900/60 border border-slate-850 shadow-glass">
            <span className="w-3 h-3 rounded-full bg-indigo-500 animate-ping"></span>
            <span>Waiting for Host to start battle...</span>
          </div>
        )}
      </div>

    </div>
  );
}
