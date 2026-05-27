import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('[Seed] Beginning database seeding...');

  // 1. Clean existing records
  await prisma.matchPlayer.deleteMany({});
  await prisma.match.deleteMany({});
  await prisma.user.deleteMany({});

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('password123', salt);

  // 2. Create sample users with aggregated statistics
  console.log('[Seed] Creating sample users...');
  
  const user1 = await prisma.user.create({
    data: {
      username: 'WordWizard',
      email: 'wizard@example.com',
      passwordHash,
      avatar: 'indigo',
      wins: 12,
      gamesPlayed: 18,
      totalPoints: 540,
      highestScore: 80
    }
  });

  const user2 = await prisma.user.create({
    data: {
      username: 'AlphaBuilder',
      email: 'alpha@example.com',
      passwordHash,
      avatar: 'purple',
      wins: 9,
      gamesPlayed: 15,
      totalPoints: 420,
      highestScore: 70
    }
  });

  const user3 = await prisma.user.create({
    data: {
      username: 'LexiconKing',
      email: 'king@example.com',
      passwordHash,
      avatar: 'amber',
      wins: 15,
      gamesPlayed: 20,
      totalPoints: 680,
      highestScore: 90
    }
  });

  // 3. Create completed matches
  console.log('[Seed] Creating completed match histories...');
  
  const match1 = await prisma.match.create({
    data: {
      roomCode: 'ABCD',
      status: 'COMPLETED',
      startedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      endedAt: new Date(Date.now() - 24 * 60 * 60 * 1000 + 60 * 1000), // 60s later
      winnerId: user3.id,
      players: {
        create: [
          {
            userId: user1.id,
            score: 50,
            isWinner: false,
            submittedWords: JSON.stringify([
              { word: 'CAT', points: 10 },
              { word: 'DOG', points: 10 },
              { word: 'PLAY', points: 20 },
              { word: 'TOY', points: 10 }
            ])
          },
          {
            userId: user3.id,
            score: 80,
            isWinner: true,
            submittedWords: JSON.stringify([
              { word: 'EAST', points: 20 },
              { word: 'SEAT', points: 20 },
              { word: 'TEAR', points: 20 },
              { word: 'RATE', points: 20 }
            ])
          }
        ]
      }
    }
  });

  const match2 = await prisma.match.create({
    data: {
      roomCode: 'WXYZ',
      status: 'COMPLETED',
      startedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      endedAt: new Date(Date.now() - 2 * 60 * 60 * 1000 + 60 * 1000),
      winnerId: user1.id,
      players: {
        create: [
          {
            userId: user1.id,
            score: 60,
            isWinner: true,
            submittedWords: JSON.stringify([
              { word: 'WEST', points: 20 },
              { word: 'BEST', points: 20 },
              { word: 'TEST', points: 20 }
            ])
          },
          {
            userId: user2.id,
            score: 40,
            isWinner: false,
            submittedWords: JSON.stringify([
              { word: 'ACT', points: 10 },
              { word: 'BAT', points: 10 },
              { word: 'MAT', points: 10 },
              { word: 'CAT', points: 10 }
            ])
          }
        ]
      }
    }
  });

  console.log('[Seed] Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('[Seed Error]', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
