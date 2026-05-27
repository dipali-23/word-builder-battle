import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load the dictionary JSON using robust relative path resolutions
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dictionaryPath = join(__dirname, '../data/dictionary.json');

let wordSet = new Set();
try {
  const dictionaryData = JSON.parse(readFileSync(dictionaryPath, 'utf8'));
  wordSet = new Set(dictionaryData.map((word) => word.toLowerCase().trim()));
  console.log(`[Dictionary Service] Loaded ${wordSet.size} words for validation.`);
} catch (error) {
  console.error('[Dictionary Error] Could not load dictionary.json:', error);
}

// Lists of letters to generate from
const VOWELS = ['A', 'E', 'I', 'O', 'U'];
const CONSONANTS = [
  'B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 
  'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z'
];

/**
 * Generates 6 letters. Ensures at least 2 vowels to guarantee high playability.
 */
export function generateLetters() {
  const letters = [];
  
  // Guarantee 2 vowels
  for (let i = 0; i < 2; i++) {
    const randomVowel = VOWELS[Math.floor(Math.random() * VOWELS.length)];
    letters.push(randomVowel);
  }

  // 4 other characters (can be vowels or consonants)
  const allLetters = [...VOWELS, ...CONSONANTS];
  for (let i = 0; i < 4; i++) {
    const randomChar = allLetters[Math.floor(Math.random() * allLetters.length)];
    letters.push(randomChar);
  }

  // Shuffle letters so they don't always appear as V V C C C C
  return letters.sort(() => Math.random() - 0.5);
}

/**
 * Validates if the letters of a given word can be formed from the generated letters pool.
 * Respects letter frequencies.
 */
export function canFormWord(word, availableLetters) {
  const wordLetters = word.toUpperCase().split('');
  const lettersPool = [...availableLetters];

  for (const char of wordLetters) {
    const index = lettersPool.indexOf(char);
    if (index === -1) {
      return false; // Character not available or already used
    }
    lettersPool.splice(index, 1); // Consume the letter
  }
  return true;
}

/**
 * Calculates score based on the word length
 */
export function calculateScore(word) {
  const len = word.length;
  if (len === 3) return 10;
  if (len === 4) return 20;
  if (len === 5) return 30;
  if (len >= 6) return 50;
  return 0;
}

/**
 * Full word validation pipeline.
 * Returns { valid: boolean, reason?: string, points?: number }
 */
export function validateWord(word, availableLetters, submittedWordsArray) {
  const normalized = word.toLowerCase().trim();

  // 1. Min 3 letters
  if (normalized.length < 3) {
    return { valid: false, reason: 'Word must be at least 3 letters long' };
  }

  // 2. Letters pool containment check
  if (!canFormWord(normalized, availableLetters)) {
    return { valid: false, reason: 'Word uses letters not in the available pool' };
  }

  // 3. Duplicate checks
  // submittedWordsArray holds objects of: { word: string, points: number } in Phase 2
  const submittedSet = new Set(
    submittedWordsArray.map((w) => (typeof w === 'string' ? w : w.word).toLowerCase())
  );
  
  if (submittedSet.has(normalized)) {
    return { valid: false, reason: 'You have already submitted this word' };
  }

  // 4. Dictionary verification
  if (!wordSet.has(normalized)) {
    return { valid: false, reason: 'Not a valid English word in the dictionary' };
  }

  const points = calculateScore(normalized);
  return { valid: true, points, normalizedWord: normalized.toUpperCase() };
}
