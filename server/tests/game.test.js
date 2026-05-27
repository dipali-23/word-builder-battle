import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateScore, generateLetters, canFormWord, validateWord } from '../services/validatorService.js';

test('Word Builder Battle - Validator Service Tests', async (t) => {

  await t.test('Score Calculations', () => {
    // Length 3 = 10 pts
    assert.equal(calculateScore('cat'), 10);
    // Length 4 = 20 pts
    assert.equal(calculateScore('play'), 20);
    // Length 5 = 30 pts
    assert.equal(calculateScore('fever'), 30);
    // Length 6+ = 50 pts
    assert.equal(calculateScore('battle'), 50);
    assert.equal(calculateScore('builder'), 50);
    // Too short
    assert.equal(calculateScore('it'), 0);
  });

  await t.test('Letters Generation Vowel Guarantee', () => {
    const letters = generateLetters();
    assert.equal(letters.length, 6, 'Should generate exactly 6 letters');
    
    const vowels = letters.filter(l => ['A', 'E', 'I', 'O', 'U'].includes(l));
    assert.ok(vowels.length >= 2, 'Should contain at least 2 vowels');
  });

  await t.test('canFormWord Letter Containment', () => {
    const pool = ['F', 'E', 'V', 'R', 'O', 'D'];
    
    // Valid: fever (wait, fever has two 'e's, pool has one)
    assert.equal(canFormWord('fever', pool), false, 'Should fail "fever" due to missing second E');
    
    // Valid: over (O, V, E, R - all in pool)
    assert.equal(canFormWord('over', pool), true, 'Should form "over"');
    
    // Valid: red (R, E, D - all in pool)
    assert.equal(canFormWord('red', pool), true, 'Should form "red"');
    
    // Invalid: cat (letters not in pool)
    assert.equal(canFormWord('cat', pool), false, 'Should fail "cat"');
  });

  await t.test('validateWord Pipeline Checks', () => {
    const pool = ['F', 'E', 'V', 'R', 'O', 'D'];
    
    // 1. Min letters test
    const shortRes = validateWord('go', pool, []);
    assert.equal(shortRes.valid, false);
    assert.match(shortRes.reason, /at least 3 letters/);

    // 2. Letters containment test
    const poolRes = validateWord('fever', pool, []);
    assert.equal(poolRes.valid, false);
    assert.match(poolRes.reason, /uses letters not in the available pool/);

    // 3. Duplicate submissions test
    // In Phase 2, submittedWords is array of { word, points }
    const history = [{ word: 'RED', points: 10 }];
    const dupRes = validateWord('red', pool, history);
    assert.equal(dupRes.valid, false);
    assert.match(dupRes.reason, /already submitted this word/);

    // 4. Valid word test (from updated 34k dictionary)
    const validRes = validateWord('red', pool, []);
    assert.equal(validRes.valid, true);
    assert.equal(validRes.points, 10);
    assert.equal(validRes.normalizedWord, 'RED');
  });

});
