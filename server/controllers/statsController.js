import { prisma } from '../prisma/db.js';

export async function getProfile(req, res) {
  try {
    const userId = req.user.id;

    // 1. Fetch User (with aggregated stats)
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // 2. Fetch all MatchPlayers for this user to extract details like average score and longest word
    const matchParticipations = await prisma.matchPlayer.findMany({
      where: { userId }
    });

    let longestWord = '';
    matchParticipations.forEach((mp) => {
      // submittedWords is stored as JSON array of objects: { word: string, points: number }
      let words = [];
      try {
        words = typeof mp.submittedWords === 'string' 
          ? JSON.parse(mp.submittedWords) 
          : mp.submittedWords;
      } catch (err) {
        words = [];
      }
      
      if (Array.isArray(words)) {
        words.forEach((entry) => {
          const w = typeof entry === 'string' ? entry : entry?.word || '';
          if (w.length > longestWord.length) {
            longestWord = w;
          }
        });
      }
    });

    const averageScore = user.gamesPlayed > 0 
      ? Math.round((user.totalPoints / user.gamesPlayed) * 10) / 10 
      : 0;

    return res.status(200).json({
      success: true,
      profile: {
        username: user.username,
        avatar: user.avatar,
        createdAt: user.createdAt,
        stats: {
          gamesPlayed: user.gamesPlayed,
          wins: user.wins,
          highestScore: user.highestScore,
          totalPoints: user.totalPoints,
          averageScore,
          longestWord: longestWord.toUpperCase() || 'N/A'
        }
      }
    });

  } catch (error) {
    console.error('[GetProfile Error]', error);
    return res.status(500).json({ error: 'Failed to retrieve profile data.' });
  }
}

export async function getLeaderboard(req, res) {
  try {
    const { sortBy } = req.query; // 'wins' | 'highestScore' | 'totalPoints'
    
    let orderByField = 'wins';
    if (sortBy === 'highestScore' || sortBy === 'totalPoints') {
      orderByField = sortBy;
    }

    const topPlayers = await prisma.user.findMany({
      take: 20, // Top 20 players
      select: {
        id: true,
        username: true,
        avatar: true,
        wins: true,
        highestScore: true,
        totalPoints: true,
        gamesPlayed: true
      },
      orderBy: {
        [orderByField]: 'desc'
      }
    });

    return res.status(200).json({
      success: true,
      leaderboard: topPlayers
    });

  } catch (error) {
    console.error('[GetLeaderboard Error]', error);
    return res.status(500).json({ error: 'Failed to retrieve global leaderboard.' });
  }
}

export async function getMatches(req, res) {
  try {
    const userId = req.user.id;

    // Fetch matches that this user participated in
    const matchParticipations = await prisma.matchPlayer.findMany({
      where: { userId },
      select: {
        matchId: true
      }
    });

    const matchIds = matchParticipations.map(mp => mp.matchId);

    // Fetch detailed match histories
    const matches = await prisma.match.findMany({
      where: {
        id: { in: matchIds }
      },
      include: {
        players: {
          include: {
            user: {
              select: {
                username: true,
                avatar: true
              }
            }
          }
        }
      },
      orderBy: {
        startedAt: 'desc'
      }
    });

    const formattedMatches = matches.map((m) => {
      const winnerPlayer = m.players.find(p => p.userId === m.winnerId);
      const winnerName = winnerPlayer?.user?.username || 'Tie / None';

      return {
        id: m.id,
        roomCode: m.roomCode,
        startedAt: m.startedAt,
        endedAt: m.endedAt,
        winnerId: m.winnerId,
        winnerName,
        status: m.status,
        playerPerformance: m.players.map(p => ({
          userId: p.userId,
          username: p.user.username,
          avatar: p.user.avatar,
          score: p.score,
          isWinner: p.isWinner,
          wordsCount: Array.isArray(p.submittedWords) 
            ? p.submittedWords.length 
            : JSON.parse(p.submittedWords || '[]').length
        }))
      };
    });

    return res.status(200).json({
      success: true,
      matches: formattedMatches
    });

  } catch (error) {
    console.error('[GetMatches Error]', error);
    return res.status(500).json({ error: 'Failed to retrieve match history list.' });
  }
}

export async function getMatchById(req, res) {
  try {
    const { id } = req.params;

    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        players: {
          include: {
            user: {
              select: {
                username: true,
                avatar: true
              }
            }
          }
        }
      }
    });

    if (!match) {
      return res.status(404).json({ error: 'Match not found.' });
    }

    const winnerPlayer = match.players.find(p => p.userId === match.winnerId);
    const winnerName = winnerPlayer?.user?.username || 'Tie / None';

    const formattedMatch = {
      id: match.id,
      roomCode: match.roomCode,
      startedAt: match.startedAt,
      endedAt: match.endedAt,
      winnerId: match.winnerId,
      winnerName,
      status: match.status,
      players: match.players.map((p) => {
        let words = [];
        try {
          words = typeof p.submittedWords === 'string' 
            ? JSON.parse(p.submittedWords) 
            : p.submittedWords;
        } catch (err) {
          words = [];
        }

        return {
          userId: p.userId,
          username: p.user.username,
          avatar: p.user.avatar,
          score: p.score,
          isWinner: p.isWinner,
          submittedWords: words
        };
      })
    };

    return res.status(200).json({
      success: true,
      match: formattedMatch
    });

  } catch (error) {
    console.error('[GetMatchById Error]', error);
    return res.status(500).json({ error: 'Failed to retrieve match details.' });
  }
}
