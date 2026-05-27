import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Clock, Send, Trophy, Check, X, Award, AlertCircle, Sparkles } from 'lucide-react';
import { AVATAR_COLORS } from '../utils/constants';

export default function Game({ roomState, submitWord, errorMsg, setErrorMsg }) {
  const { user } = useAuth();
  const [wordInput, setWordInput] = useState('');
  const [submitFeedback, setSubmitFeedback] = useState(null); // { text, type: 'success' | 'error' }
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef(null);

  // Autofocus the input on load
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleWordSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitFeedback(null);

    const word = wordInput.trim().toUpperCase();
    if (!word) return;

    if (word.length < 3) {
      setSubmitFeedback({ text: 'Must be at least 3 letters!', type: 'error' });
      return;
    }

    setSubmitting(true);
    submitWord(word, (res) => {
      setSubmitting(false);
      if (res.success) {
        setSubmitFeedback({ 
          text: `+${res.points} pts: "${res.word}"!`, 
          type: 'success' 
        });
        setWordInput('');
      } else {
        setSubmitFeedback({ 
          text: res.error || 'Invalid word submission.', 
          type: 'error' 
        });
      }
      
      // Auto-focus input again
      if (inputRef.current) {
        inputRef.current.focus();
      }
    });
  };

  const getAvatarClass = (colorName) => {
    const col = AVATAR_COLORS.find(c => c.value === colorName);
    return col ? col.class : 'bg-indigo-600 text-white';
  };

  if (!roomState || !user) return null;

  // Find current player in list by database user ID
  const currentPlayer = roomState.players.find((p) => p.userId === user.id);
  const submittedWords = currentPlayer?.submittedWords || [];

  // Sort players by score to render dynamic live leaderboard
  const sortedPlayers = [...roomState.players].sort((a, b) => b.score - a.score);

  // Determine low timer alert (under 10 seconds)
  const isTimerLow = roomState.timer <= 10;

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-start px-2 animate-float-slow">
      
      {/* LEFT AREA: Game Control, Letters & Input (8 Cols) */}
      <div className="md:col-span-8 space-y-6">
        
        {/* Game Stats Bar: Room Code & Timer */}
        <div className="glass-panel p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-base font-black uppercase tracking-wider text-slate-350">Room Code:</span>
            <span className="font-black text-base text-indigo-400 tracking-wider bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20">
              {roomState.code}
            </span>
          </div>

          {/* Synchronized Timer */}
          <div className="flex items-center gap-3">
            <Clock size={22} className={isTimerLow ? 'text-red-500 animate-pulse' : 'text-indigo-400'} />
            <span className="text-base font-black uppercase tracking-wider text-slate-350">Time Left:</span>
            <span className={`font-black text-3xl font-mono tracking-tight ${
              isTimerLow ? 'text-red-500 animate-ping' : 'text-slate-100'
            }`}>
              {roomState.timer}s
            </span>
          </div>
        </div>

        {/* Letters Panel */}
        <div className="glass-panel p-6 md:p-8 text-center space-y-6">
          <span className="text-base md:text-lg font-black uppercase tracking-wider text-slate-250 block">Available Letters</span>
          
          <div className="flex flex-wrap items-center justify-center gap-4 py-2">
            {roomState.letters.map((char, index) => (
              <div
                key={index}
                className="w-18 h-18 sm:w-22 sm:h-22 bg-gradient-to-br from-indigo-900 to-indigo-950 border-2 border-indigo-700/80 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl font-black text-white shadow-neon-primary tile-3d cursor-default select-none animate-float"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {char}
              </div>
            ))}
          </div>

          <p className="text-base text-slate-300 font-semibold bg-slate-950/60 p-4 rounded-xl border border-slate-900 leading-relaxed">
            Form words of 3 or more letters using the letters above. Repeat letters only if they appear multiple times.
          </p>
        </div>

        {/* Word Submission Form */}
        <div className="glass-panel p-6 space-y-4">
          <form onSubmit={handleWordSubmit} className="space-y-4">
            <div className="relative flex gap-3">
              <input
                ref={inputRef}
                type="text"
                placeholder="Type your word here..."
                value={wordInput}
                onChange={(e) => {
                  setWordInput(e.target.value.replace(/[^A-Za-z]/gi, '').toUpperCase());
                  if (submitFeedback) setSubmitFeedback(null);
                }}
                disabled={submitting}
                className="flex-grow bg-slate-950 border border-slate-800 text-white placeholder-slate-700 rounded-xl py-4 px-6 outline-none focus:border-brand-primary/80 transition-all font-black text-2xl tracking-widest uppercase"
              />
              <button
                type="submit"
                disabled={submitting || !wordInput.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:border-slate-800 disabled:shadow-none active:scale-[0.98] border border-indigo-500 text-white rounded-xl px-8 transition-all flex items-center justify-center shadow-neon-primary gap-2"
              >
                <Send size={22} />
                <span className="hidden md:inline font-extrabold text-base md:text-lg">Submit</span>
              </button>
            </div>
          </form>

          {/* Submission Feedback Toast inside panels */}
          {submitFeedback && (
            <div className={`flex items-center gap-2.5 p-4 rounded-lg border text-base font-bold transition-all duration-300 ${
              submitFeedback.type === 'success'
                ? 'bg-brand-accent/10 border-brand-accent/20 text-brand-accent'
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              {submitFeedback.type === 'success' ? (
                <Check size={18} className="flex-shrink-0" />
              ) : (
                <X size={18} className="flex-shrink-0" />
              )}
              <span>{submitFeedback.text}</span>
            </div>
          )}
        </div>

        {/* Scoring Guide Legend */}
        <div className="glass-panel p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-base font-bold">
          <div className="p-3 bg-slate-950/45 border border-slate-800/40 rounded-xl">
            <span className="font-black block text-slate-200">3 Ltrs</span>
            <span className="font-black text-brand-accent text-sm md:text-base mt-0.5 block">10 pts</span>
          </div>
          <div className="p-3 bg-slate-950/45 border border-slate-800/40 rounded-xl">
            <span className="font-black block text-slate-200">4 Ltrs</span>
            <span className="font-black text-brand-accent text-sm md:text-base mt-0.5 block">20 pts</span>
          </div>
          <div className="p-3 bg-slate-950/45 border border-slate-800/40 rounded-xl">
            <span className="font-black block text-slate-200">5 Ltrs</span>
            <span className="font-black text-brand-accent text-sm md:text-base mt-0.5 block">30 pts</span>
          </div>
          <div className="p-3 bg-slate-950/45 border border-slate-800/40 rounded-xl">
            <span className="font-black block text-slate-200">6+ Ltrs</span>
            <span className="font-black text-brand-accent text-sm md:text-base mt-0.5 block">50 pts</span>
          </div>
        </div>

      </div>

      {/* RIGHT AREA: Scoreboard & Submitted Words (4 Cols) */}
      <div className="md:col-span-4 space-y-6 w-full">
        
        {/* Dynamic Leaderboard */}
        <div className="glass-panel p-5 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3.5">
            <Trophy size={22} className="text-amber-400" />
            <span className="text-lg font-extrabold text-slate-200">Scoreboard</span>
          </div>

          <div className="space-y-3">
            {sortedPlayers.map((player, idx) => {
              const isSelf = player.userId === user.id;
              const isFirst = idx === 0;
              const isOffline = !player.active;

              return (
                <div
                  key={player.userId}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
                    isSelf
                      ? 'bg-indigo-500/10 border-indigo-500/30 shadow-neon-primary'
                      : isOffline
                      ? 'bg-slate-950/20 border-slate-900/60 opacity-50'
                      : 'bg-slate-900/35 border-slate-800/40 hover:border-slate-750'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`text-base font-black w-6 text-center ${
                      isFirst ? 'text-amber-400' : 'text-slate-400'
                    }`}>
                      #{idx + 1}
                    </span>
                    <div className="truncate">
                      <span className={`font-bold text-base md:text-lg block truncate ${
                        isSelf ? 'text-white' : 'text-slate-200'
                      }`}>
                        {player.name} {isSelf && <span className="text-xs font-black text-indigo-300">(You)</span>}
                      </span>
                      {isOffline && (
                        <span className="text-[9px] text-red-400 font-extrabold uppercase tracking-wide block animate-pulse">
                          Offline
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <span className="font-black text-base md:text-lg text-slate-100 flex-shrink-0">
                    {player.score} pts
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Successfully Submitted Words Logs */}
        <div className="glass-panel p-5 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3.5">
            <Award size={22} className="text-emerald-400" />
            <span className="text-lg font-extrabold text-slate-200">Your Valid Words ({submittedWords.length})</span>
          </div>

          {submittedWords.length === 0 ? (
            <p className="text-slate-450 text-base italic text-center py-4">No words submitted yet. Start typing!</p>
          ) : (
            <div className="max-h-56 overflow-y-auto no-scrollbar flex flex-wrap gap-2.5 py-1">
              {submittedWords.map((entry, idx) => {
                const word = typeof entry === 'string' ? entry : entry.word;
                const pts = typeof entry === 'string' ? '' : ` (${entry.points})`;
                return (
                  <div
                    key={idx}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800/80 text-base font-extrabold text-slate-200 flex items-center gap-1.5 shadow-glass"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    {word}{pts}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
