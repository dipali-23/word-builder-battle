import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { TableSkeleton } from '../components/LoadingSkeleton';
import { History, ShieldAlert, ChevronDown, ChevronUp, Clock, Crown, Award, BookOpen } from 'lucide-react';
import { AVATAR_COLORS } from '../utils/constants';

export default function MatchHistory() {
  const [matches, setMatches] = useState([]);
  const [expandedMatchId, setExpandedMatchId] = useState(null);
  const [matchDetails, setMatchDetails] = useState({}); // Caches fetched details
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function fetchMatches() {
      try {
        const res = await api.get('/game/matches');
        if (res.data.success) {
          setMatches(res.data.matches);
        } else {
          setErrorMsg('Failed to load match history.');
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('Failed to connect to history server.');
      } finally {
        setLoading(false);
      }
    }
    fetchMatches();
  }, []);

  const toggleExpandMatch = async (matchId) => {
    if (expandedMatchId === matchId) {
      setExpandedMatchId(null);
      return;
    }

    setExpandedMatchId(matchId);

    // If details are not already cached, fetch them
    if (!matchDetails[matchId]) {
      setDetailsLoading(true);
      try {
        const res = await api.get(`/game/match/${matchId}`);
        if (res.data.success) {
          setMatchDetails(prev => ({
            ...prev,
            [matchId]: res.data.match
          }));
        }
      } catch (err) {
        console.error('Failed to load match details', err);
      } finally {
        setDetailsLoading(false);
      }
    }
  };

  const getAvatarClass = (colorName) => {
    const col = AVATAR_COLORS.find(c => c.value === colorName);
    return col ? col.class : 'bg-indigo-600 text-white';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 px-4 animate-float-slow">
      <div className="text-center space-y-2">
        <h1 className="text-3xl md:text-4xl font-extrabold text-white flex items-center justify-center gap-2.5">
          <History className="text-indigo-400" />
          Battle History
        </h1>
        <p className="text-slate-350 text-base font-semibold">Review your previous matches, submissions, and outcomes</p>
      </div>

      {errorMsg ? (
        <div className="glass-panel p-6 text-center space-y-4">
          <ShieldAlert size={48} className="text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-white">Error</h2>
          <p className="text-slate-350">{errorMsg}</p>
        </div>
      ) : loading ? (
        <TableSkeleton rows={5} />
      ) : matches.length === 0 ? (
        <div className="glass-panel p-10 text-center text-slate-400 italic text-base">
          No matches played yet. Go ahead and start a new private room!
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((match) => {
            const isExpanded = expandedMatchId === match.id;
            const isCompleted = match.status === 'COMPLETED';

            return (
              <div 
                key={match.id} 
                className={`glass-panel overflow-hidden transition-all duration-300 border ${
                  isExpanded ? 'border-indigo-500/40 shadow-neon-primary' : 'border-slate-800/80'
                }`}
              >
                {/* Collapsed Header Bar */}
                <button
                  onClick={() => toggleExpandMatch(match.id)}
                  className="w-full p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left hover:bg-slate-900/10 transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-extrabold text-sm uppercase tracking-wider text-slate-400 bg-slate-950/60 border border-slate-900 px-2.5 py-1 rounded-lg">
                      Room {match.roomCode}
                    </span>
                    <span className={`text-xs font-black px-2 py-0.5 rounded-md ${
                      match.status === 'COMPLETED' 
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
                        : match.status === 'ABANDONED'
                        ? 'bg-red-500/10 border border-red-500/20 text-red-400'
                        : 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-400'
                    }`}>
                      {match.status}
                    </span>
                    <span className="flex items-center gap-1 text-slate-400 text-sm font-semibold">
                      <Clock size={12} />
                      {formatDate(match.startedAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto">
                    <div className="text-right">
                      {isCompleted ? (
                        <p className="text-sm font-semibold text-slate-350">
                          Winner:{' '}
                          <span className="font-black text-slate-100 uppercase tracking-wide">
                            {match.winnerName}
                          </span>
                        </p>
                      ) : (
                        <p className="text-sm text-slate-400 italic">No Winner</p>
                      )}
                    </div>
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </button>

                {/* Expanded Details Pane */}
                {isExpanded && (
                  <div className="p-6 border-t border-slate-900 bg-slate-950/40 space-y-6">
                    {detailsLoading && !matchDetails[match.id] ? (
                      <div className="flex items-center justify-center py-6 gap-2">
                        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-sm text-slate-400 font-bold">Loading match details...</span>
                      </div>
                    ) : matchDetails[match.id] ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                        
                        {/* Final Scoreboard Section */}
                        <div className="space-y-4">
                          <h4 className="text-base font-black text-slate-200 border-b border-slate-900 pb-2 flex items-center gap-2">
                            <Crown size={16} className="text-amber-400" />
                            Final Scoreboard
                          </h4>
                          <div className="space-y-2">
                            {matchDetails[match.id].players.map((player) => (
                              <div
                                key={player.userId}
                                className={`flex items-center justify-between p-3.5 rounded-xl border ${
                                  player.isWinner 
                                    ? 'bg-amber-500/5 border-amber-500/20 shadow-neon-secondary' 
                                    : 'bg-slate-900/40 border-slate-800/60'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center font-black text-xs uppercase ${getAvatarClass(player.avatar)}`}>
                                    {player.username.slice(0, 2)}
                                  </div>
                                  <span className="font-bold text-base text-slate-200 truncate">
                                    {player.username}
                                  </span>
                                </div>
                                <span className={`font-black text-base ${player.isWinner ? 'text-amber-450' : 'text-slate-100'}`}>
                                  {player.score} pts
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Words Submitted Review Section */}
                        <div className="space-y-4">
                          <h4 className="text-base font-black text-slate-200 border-b border-slate-900 pb-2 flex items-center gap-2">
                            <BookOpen size={16} className="text-indigo-400" />
                            Submitted Words
                          </h4>
                          
                          <div className="space-y-4 max-h-64 overflow-y-auto no-scrollbar pr-1">
                            {matchDetails[match.id].players.map((player) => (
                              <div key={player.userId} className="space-y-2">
                                <p className="text-sm font-black text-slate-300">{player.username}</p>
                                
                                {player.submittedWords.length === 0 ? (
                                  <p className="text-xs text-slate-450 italic pl-2">No words created.</p>
                                ) : (
                                  <div className="flex flex-wrap gap-1.5 pl-2">
                                    {player.submittedWords.map((entry, idx) => {
                                      const word = typeof entry === 'string' ? entry : entry?.word || '';
                                      const pts = typeof entry === 'string' ? '' : ` (${entry?.points} pts)`;
                                      return (
                                        <span 
                                          key={idx}
                                          className="px-2.5 py-1 rounded bg-slate-950 border border-slate-900 text-xs font-bold text-slate-200"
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
                    ) : (
                      <p className="text-slate-400 text-sm text-center italic py-2">Could not retrieve details.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
