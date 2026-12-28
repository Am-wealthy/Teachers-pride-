import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_BROADSHEETS } from '../data/landingSampleSheets';
import { calculateBroadsheet, clampScore, determineGrade } from './gradingEngine';
import { generateBroadsheetPdfBytes } from './pdfGenerator';

test('clampScore enforces [0, maxScore] boundaries', () => {
  assert.equal(clampScore(-12), 0);
  assert.equal(clampScore(115), 100);
  assert.equal(clampScore(Number.NaN), 0);
  assert.equal(clampScore(84.5), 84.5);
});

test('determineGrade switches accurately between standard and honors scales', () => {
  assert.equal(determineGrade(89.2, 'standard'), 'A');
  assert.equal(determineGrade(78.0, 'standard'), 'B');
  assert.equal(determineGrade(95.0, 'honors'), 'A+');
  assert.equal(determineGrade(45.0, 'standard'), 'F');
});

test('calculateBroadsheet computes totals, averages, pass rates, and tie ranks', () => {
  const result = calculateBroadsheet(SAMPLE_BROADSHEETS[0]);
  assert.equal(result.rows.length, 6);
  assert.equal(result.rows[0].name, 'Sarah Jenkins');
  assert.equal(result.rows[0].total, 438);
  assert.equal(result.rows[0].average, 87.6);
  assert.equal(result.rows[0].letterGrade, 'A');

  // Elena Rostova has highest total (462) -> rank 1
  assert.equal(result.rows[2].rank, 1);
  // Marcus Thorne & David Chen share exact score (402) -> tied rank
  assert.equal(result.rows[1].rank, result.rows[3].rank);
  // Liam OConnor average 47.6 < 50 -> failed
  assert.equal(result.rows[5].passed, false);
  assert.equal(result.passCount, 5);
});

test('generateBroadsheetPdfBytes produces valid PDF 1.4 output with Fav Lis Noble attribution', () => {
  const sheet = calculateBroadsheet(SAMPLE_BROADSHEETS[0]);
  const bytes = generateBroadsheetPdfBytes(sheet);
  const text = new TextDecoder().decode(bytes);

  assert.equal(text.startsWith('%PDF-1.4\n'), true);
  assert.equal(text.includes('%%EOF'), true);
  assert.equal(text.includes('Sarah Jenkins'), true);
  assert.equal(text.includes('Fav Lis Noble Tech Company'), true);
});
