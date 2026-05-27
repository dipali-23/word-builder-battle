import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Trophy, RefreshCw, Crown, Award, BookOpen, AlertCircle, Loader2, LogOut } from 'lucide-react';
import { AVATAR_COLORS } from '../utils/constants';

export default function Result({ roomState, leaveRoom, playAgain, errorMsg, setErrorMsg }) {
  const [resetting, setResetting] = useState(false);
  const { user } = useAuth();

  const handlePlayAgain = () => {
    setErrorMsg('');
    setResetting(true);

    playAgain((res) => {
      setResetting(false);
      if (!res.success) {
        setErrorMsg(res.error || 'Failed to reset the game.');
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

  // Determine the winner(s)
  const sortedPlayers = [...roomState.players].sort((a, b) => b.score - a.score);
  const highestScore = sortedPlayers[0]?.score || 0;
  
  // Find all players with the highest score (handles ties)
  const winners = sortedPlayers.filter((p) => p.score === highestScore && highestScore > 0);

  let winnerText = '';
  if (winners.length === 0) {
    winnerText = 'No one scored any points! 😮';
  } else if (winners.length === 1) {
    winnerText = `${winners[0].name} wins the clash! 🎉`;
  } else {
    winnerText = `It's a Tie! Winners: ${winners.map((w) => w.name).join(' & ')}! 🤝`;
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 px-2 animate-float-slow">
      
      {/* Dynamic Celebration Hero */}
      <div className="glass-panel p-8 md:p-12 text-center space-y-6 relative overflow-hidden bg-gradient-to-b from-indigo-950/40 to-slate-950/60 rounded-3xl border-slate-800 shadow-2xl">
        
        {/* Neon light background elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
        
        {winners.length > 0 ? (
          <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-amber-500/10 border-2 border-amber-500/30 text-amber-400 mb-2 animate-float shadow-neon-secondary">
            <Trophy size={56} className="drop-shadow-[0_0_20px_rgba(245,158,11,0.6)]" />
          </div>
        ) : (
          <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-slate-800 border-2 border-slate-700 text-slate-400 mb-2 shadow-inner">
            <AlertCircle size={56} />
          </div>
        )}

        <div className="space-y-2">
          <span className="text-base md:text-lg font-black uppercase tracking-widest text-indigo-400 glow-indigo block">
            Battle Finished
          </span>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight drop-shadow-md">
            {winnerText}
          </h2>
        </div>

        {winners.length === 1 && (
          <div className="flex justify-center pt-2">
            <span className="inline-flex items-center gap-2 text-base md:text-lg font-black text-amber-400 bg-amber-500/10 border-2 border-amber-500/20 px-6 py-2.5 rounded-2xl shadow-neon-secondary">
              <Crown size={18} className="animate-pulse" />
              Final Score: {winners[0].score} points
            </span>
          </div>
        )}
      </div>

      {/* Grid of Results & Submitted Words Log */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Card: Final Scoreboard Leaderboard (5 Cols) */}
        <div className="glass-panel p-6 md:p-8 md:col-span-5 space-y-6">
          <h3 className="font-extrabold text-xl md:text-2xl text-slate-100 border-b border-slate-800 pb-3 flex items-center gap-2.5">
            <Trophy size={24} className="text-indigo-400" />
            Final Leaderboard
          </h3>

          <div className="space-y-3.5">
            {sortedPlayers.map((player, idx) => {
              const isWinner = winners.some((w) => w.userId === player.userId);
              const isSelf = player.userId === user.id;

              return (
                <div
                  key={player.userId}
                  className={`flex items-center justify-between p-4 md:p-5 rounded-2xl border transition-all ${
                    isWinner
                      ? 'bg-amber-500/5 border-amber-500/30 shadow-neon-secondary'
                      : isSelf
                      ? 'bg-indigo-500/5 border-indigo-500/20 shadow-neon-primary'
                      : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700/60'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {isWinner ? (
                      <Crown size={22} className="text-amber-400 flex-shrink-0 animate-bounce" />
                    ) : (
                      <span className="text-base md:text-lg font-black text-slate-400 w-5 text-center">{idx + 1}</span>
                    )}
                    <span className="font-bold text-base md:text-lg text-slate-200 truncate">
                      {player.name} {isSelf && <span className="text-xs font-black text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md ml-1">(You)</span>}
                    </span>
                  </div>
                  
                  <span className={`font-black text-base md:text-lg ${isWinner ? 'text-amber-400' : 'text-slate-200'}`}>
                    {player.score} pts
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Card: Word Submissions Review (7 Cols) */}
        <div className="glass-panel p-6 md:p-8 md:col-span-7 space-y-6">
          <h3 className="font-extrabold text-xl md:text-2xl text-slate-100 border-b border-slate-800 pb-3 flex items-center gap-2.5">
            <BookOpen size={24} className="text-emerald-400" />
            Word History Review
          </h3>

          <div className="space-y-6 max-h-[400px] overflow-y-auto pr-1 no-scrollbar">
            {sortedPlayers.map((player) => (
              <div key={player.userId} className="space-y-4 bg-slate-900/20 p-5 rounded-2xl border border-slate-800/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-[10px] uppercase ${getAvatarClass(player.avatar)}`}>
                      {player.name.slice(0, 2)}
                    </div>
                    <span className="text-base md:text-lg font-black text-slate-100">{player.name}</span>
                  </div>
                  <span className="text-xs md:text-sm font-extrabold text-slate-400 bg-slate-800 px-3 py-1 rounded-full">
                    {player.submittedWords.length} words
                  </span>
                </div>

                {player.submittedWords.length === 0 ? (
                  <p className="text-sm md:text-base text-slate-400 font-medium italic pl-2">No words created.</p>
                ) : (
                  <div className="flex flex-wrap gap-2.5 pl-2">
                    {player.submittedWords.map((entry, idx) => {
                      const word = typeof entry === 'string' ? entry : entry.word;
                      const pts = typeof entry === 'string' ? '' : ` (${entry.points})`;
                      return (
                        <span
                          key={idx}
                          className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm md:text-base font-extrabold text-slate-200 shadow-sm"
                        >
                          {word}{pts}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Play Again Panel Controls */}
      <div className="glass-panel p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left space-y-2">
          <h4 className="font-black text-lg md:text-xl text-slate-100">Want another round?</h4>
          <p className="text-sm md:text-base text-slate-355 font-semibold">Restarting resets all player scores and keeps them in this room.</p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-base">
            <AlertCircle size={18} className="flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={() => leaveRoom()}
            className="flex items-center gap-2 py-4 px-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors font-black text-base md:text-lg"
          >
            <LogOut size={16} />
            Leave Room
          </button>

          {isHost ? (
            <button
              onClick={handlePlayAgain}
              disabled={resetting}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 active:scale-[0.98] text-white py-4 px-8 rounded-2xl font-black text-base md:text-lg tracking-wider transition-all shadow-neon-primary flex items-center gap-2"
            >
              {resetting ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <RefreshCw size={18} />
              )}
              {resetting ? 'Resetting room...' : 'Play Again'}
            </button>
          ) : (
            <div className="flex items-center gap-3 text-slate-200 text-base md:text-lg font-bold py-4 px-8 rounded-2xl bg-slate-950 border border-slate-900 shadow-glass">
              <span className="w-3 h-3 rounded-full bg-indigo-500 animate-ping"></span>
              <span>Waiting for Host to restart...</span>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
