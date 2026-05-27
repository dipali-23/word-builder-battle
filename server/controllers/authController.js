import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma/db.js';
import { registerSchema, loginSchema } from '../validators/authValidator.js';

const JWT_SECRET = process.env.JWT_SECRET || 'local-development-secret-key-12345';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT Helper
function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

export async function register(req, res) {
  try {
    // 1. Validate payload
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      const errorMsg = parsed.error.errors[0]?.message || 'Invalid input data';
      return res.status(400).json({ error: errorMsg });
    }

    const { username, email, password, avatar } = parsed.data;

    // 2. Check duplicate username or email
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username: { equals: username, mode: 'insensitive' } },
          { email: { equals: email, mode: 'insensitive' } }
        ]
      }
    });

    if (existingUser) {
      if (existingUser.username.toLowerCase() === username.toLowerCase()) {
        return res.status(400).json({ error: 'Username is already taken' });
      }
      return res.status(400).json({ error: 'Email is already registered' });
    }

    // 3. Hash Password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 4. Create User
    const newUser = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        avatar
      }
    });

    // 5. Generate Token
    const token = generateToken(newUser);

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        avatar: newUser.avatar,
        createdAt: newUser.createdAt,
        stats: {
          wins: newUser.wins,
          gamesPlayed: newUser.gamesPlayed,
          totalPoints: newUser.totalPoints,
          highestScore: newUser.highestScore
        }
      }
    });

  } catch (error) {
    console.error('[Register Error]', error);
    return res.status(500).json({ error: 'Registration failed due to a server error.' });
  }
}

export async function login(req, res) {
  try {
    // 1. Validate payload
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const errorMsg = parsed.error.errors[0]?.message || 'Username/Email and Password are required';
      return res.status(400).json({ error: errorMsg });
    }

    const { identifier, password } = parsed.data;

    // 2. Find user (by username or email)
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: { equals: identifier, mode: 'insensitive' } },
          { email: { equals: identifier, mode: 'insensitive' } }
        ]
      }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid username or password' });
    }

    // 3. Verify password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid username or password' });
    }

    // 4. Generate Token
    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt,
        stats: {
          wins: user.wins,
          gamesPlayed: user.gamesPlayed,
          totalPoints: user.totalPoints,
          highestScore: user.highestScore
        }
      }
    });

  } catch (error) {
    console.error('[Login Error]', error);
    return res.status(500).json({ error: 'Login failed due to a server error.' });
  }
}

export async function getMe(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt,
        stats: {
          wins: user.wins,
          gamesPlayed: user.gamesPlayed,
          totalPoints: user.totalPoints,
          highestScore: user.highestScore
        }
      }
    });
  } catch (error) {
    console.error('[GetMe Error]', error);
    return res.status(500).json({ error: 'Could not fetch session profile.' });
  }
}
