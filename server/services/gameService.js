import { prisma } from '../prisma/db.js';
import { MATCH_STATUS } from '../constants/gameConstants.js';

/**
 * Initializes a match record in PostgreSQL when the game begins.
 */
export async function initializeMatch(room) {
  try {
    const players = Object.values(room.players);
    if (players.length === 0) return null;

    // Create Match in ACTIVE status
    const match = await prisma.match.create({
      data: {
        roomCode: room.code,
        status: MATCH_STATUS.ACTIVE,
        startedAt: new Date()
      }
    });

    room.matchId = match.id;
    console.log(`[Game Service] Match initialized in DB: ${match.id} for Room ${room.code}`);
    return match.id;

  } catch (error) {
    console.error('[InitializeMatch Error] Failed to write match starter:', error);
    return null;
  }
}

/**
 * Records match outcomes, player details, and updates cached statistics in PostgreSQL.
 * Executed in a single database transaction for consistency.
 */
export async function persistMatchResult(room) {
  if (!room.matchId) {
    console.warn(`[Game Service] Cannot persist Room ${room.code}: No matchId associated.`);
    return;
  }

  try {
    const players = Object.values(room.players);
    if (players.length === 0) return;

    // 1. Calculate highest score to identify winner(s)
    const highestScore = Math.max(...players.map(p => p.score));
    
    // Determine winner ID (if exactly one player has the highest score and it is > 0)
    const topScorers = players.filter(p => p.score === highestScore);
    const hasWinner = highestScore > 0;
    const winnerId = (hasWinner && topScorers.length === 1) ? topScorers[0].userId : null;

    console.log(`[Game Service] Saving match results for ${room.matchId}. Winner: ${winnerId || 'Tie/None'}`);

    // 2. Perform database transaction to write match players and aggregate user profiles
    await prisma.$transaction(async (tx) => {
      // A. Update Match record
      await tx.match.update({
        where: { id: room.matchId },
        data: {
          status: MATCH_STATUS.COMPLETED,
          endedAt: new Date(),
          winnerId
        }
      });

      // B. Create MatchPlayer records and update User profiles
      for (const p of players) {
        const isWinner = hasWinner && p.score === highestScore;

        // Create player stats record
        await tx.matchPlayer.create({
          data: {
            matchId: room.matchId,
            userId: p.userId,
            score: p.score,
            isWinner,
            // submittedWords stores array of: { word: string, points: number }
            submittedWords: JSON.stringify(p.submittedWords)
          }
        });

        // Fetch current user stats to update
        const user = await tx.user.findUnique({
          where: { id: p.userId },
          select: { wins: true, gamesPlayed: true, totalPoints: true, highestScore: true }
        });

        if (user) {
          const nextWins = isWinner ? user.wins + 1 : user.wins;
          const nextGamesPlayed = user.gamesPlayed + 1;
          const nextTotalPoints = user.totalPoints + p.score;
          const nextHighestScore = Math.max(user.highestScore, p.score);

          // Update aggregated user stats in DB
          await tx.user.update({
            where: { id: p.userId },
            data: {
              wins: nextWins,
              gamesPlayed: nextGamesPlayed,
              totalPoints: nextTotalPoints,
              highestScore: nextHighestScore
            }
          });
        }
      }
    });

    console.log(`[Game Service] Successfully saved results for Match ${room.matchId}`);

  } catch (error) {
    console.error('[PersistMatchResult Error] Failed to complete match transaction:', error);
  }
}

/**
 * Handles match abandonment if all players leave or disconnected mid-game.
 */
export async function abandonMatch(matchId) {
  if (!matchId) return;

  try {
    await prisma.match.update({
      where: { id: matchId },
      data: {
        status: MATCH_STATUS.ABANDONED,
        endedAt: new Date()
      }
    });
    console.log(`[Game Service] Match ${matchId} marked ABANDONED in DB.`);
  } catch (error) {
    console.error('[AbandonMatch Error]', error);
  }
}
