import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { TableSkeleton } from '../components/LoadingSkeleton';
import { Trophy, ShieldAlert, Award, Star, Zap } from 'lucide-react';
import { AVATAR_COLORS } from '../utils/constants';

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [sortBy, setSortBy] = useState('wins'); // 'wins' | 'highestScore' | 'totalPoints'
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function fetchLeaderboard() {
      setLoading(true);
      try {
        const res = await api.get(`/game/leaderboard?sortBy=${sortBy}`);
        if (res.data.success) {
          setLeaderboard(res.data.leaderboard);
        } else {
          setErrorMsg('Failed to load leaderboard.');
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('Failed to connect to stats database.');
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, [sortBy]);

  const getAvatarClass = (colorName) => {
    const col = AVATAR_COLORS.find(c => c.value === colorName);
    return col ? col.class : 'bg-indigo-600 text-white';
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 px-4 animate-float-slow">
      <div className="text-center space-y-2">
        <h1 className="text-3xl md:text-4xl font-extrabold text-white flex items-center justify-center gap-2">
          <Trophy className="text-amber-400" />
          Global Leaderboard
        </h1>
        <p className="text-slate-350 text-base">Top Word Builder Battle champions across the network</p>
      </div>

      {/* Sorting Tabs Selector */}
      <div className="flex bg-slate-950/80 p-1.5 rounded-2xl border border-slate-900 gap-1.5">
        <button
          onClick={() => setSortBy('wins')}
          disabled={loading && sortBy === 'wins'}
          className={`flex-grow flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm md:text-base transition-all ${
            sortBy === 'wins'
              ? 'bg-indigo-600 text-white shadow-neon-primary'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
          }`}
        >
          <Trophy size={16} />
          Wins
        </button>
        <button
          onClick={() => setSortBy('highestScore')}
          disabled={loading && sortBy === 'highestScore'}
          className={`flex-grow flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm md:text-base transition-all ${
            sortBy === 'highestScore'
              ? 'bg-indigo-600 text-white shadow-neon-primary'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
          }`}
        >
          <Star size={16} />
          Highest Score
        </button>
        <button
          onClick={() => setSortBy('totalPoints')}
          disabled={loading && sortBy === 'totalPoints'}
          className={`flex-grow flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm md:text-base transition-all ${
            sortBy === 'totalPoints'
              ? 'bg-indigo-600 text-white shadow-neon-primary'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
          }`}
        >
          <Zap size={16} />
          Total Points
        </button>
      </div>

      {errorMsg ? (
        <div className="glass-panel p-6 text-center space-y-4">
          <ShieldAlert size={48} className="text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-white">Error</h2>
          <p className="text-slate-350">{errorMsg}</p>
        </div>
      ) : loading ? (
        <TableSkeleton rows={8} />
      ) : leaderboard.length === 0 ? (
        <div className="glass-panel p-8 text-center text-slate-400 italic text-base">
          No matches played yet. Be the first to join the leaderboard!
        </div>
      ) : (
        <div className="glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 text-xs md:text-sm font-extrabold uppercase tracking-wider text-slate-400 bg-slate-900/20">
                  <th className="py-4 px-6 text-center w-16">Rank</th>
                  <th className="py-4 px-6">Player</th>
                  <th className="py-4 px-6 text-center">Wins</th>
                  <th className="py-4 px-6 text-center">High Score</th>
                  <th className="py-4 px-6 anonymity-th text-center">Total Points</th>
                  <th className="py-4 px-6 text-center">Games</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 text-base">
                {leaderboard.map((player, idx) => {
                  const isTop3 = idx < 3;
                  const medalColors = ['text-amber-400', 'text-slate-300', 'text-amber-600'];

                  return (
                    <tr 
                      key={player.id} 
                      className={`hover:bg-slate-900/10 transition-colors ${
                        isTop3 ? 'bg-slate-900/5' : ''
                      }`}
                    >
                      <td className="py-4.5 px-6 text-center font-black">
                        {isTop3 ? (
                          <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-900/40 border border-slate-800 ${medalColors[idx]}`}>
                            {idx + 1}
                          </span>
                        ) : (
                          <span className="text-slate-400">{idx + 1}</span>
                        )}
                      </td>
                      <td className="py-4.5 px-6 font-bold text-slate-200">
                        <div className="flex items-center gap-3">
                          <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center font-black text-xs uppercase ${getAvatarClass(player.avatar)}`}>
                            {player.username.slice(0, 2)}
                          </div>
                          <span>{player.username}</span>
                        </div>
                      </td>
                      <td className={`py-4.5 px-6 text-center font-black ${sortBy === 'wins' ? 'text-amber-400 font-extrabold text-lg' : 'text-slate-300'}`}>
                        {player.wins}
                      </td>
                      <td className={`py-4.5 px-6 text-center font-black ${sortBy === 'highestScore' ? 'text-indigo-400 font-extrabold text-lg' : 'text-slate-300'}`}>
                        {player.highestScore}
                      </td>
                      <td className={`py-4.5 px-6 text-center font-black ${sortBy === 'totalPoints' ? 'text-emerald-400 font-extrabold text-lg' : 'text-slate-300'}`}>
                        {player.totalPoints}
                      </td>
                      <td className="py-4.5 px-6 text-center font-bold text-slate-400">
                        {player.gamesPlayed}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
