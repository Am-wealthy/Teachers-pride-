export type GradingScalePreset = 'standard' | 'honors';

export interface StudentRawRow {
  id: string;
  name: string;
  scores: number[];
  rawNote?: string;
}

export interface BroadsheetInput {
  id: string;
  school: string;
  title: string;
  term: string;
  educator: string;
  subjects: string[];
  students: StudentRawRow[];
  maxScorePerSubject?: number;
  passThreshold?: number;
  scale?: GradingScalePreset;
}

export interface StudentCalculatedRow {
  id: string;
  name: string;
  scores: number[];
  total: number;
  maxPossible: number;
  average: number;
  letterGrade: string;
  passed: boolean;
  rank: number;
}

export interface ClassBroadsheet {
  id: string;
  school: string;
  title: string;
  term: string;
  educator: string;
  subjects: string[];
  maxScorePerSubject: number;
  passThreshold: number;
  scale: GradingScalePreset;
  rows: StudentCalculatedRow[];
  classAverage: number;
  highestAverage: number;
  passCount: number;
  passRate: number;
}

export function clampScore(value: number, maxScore = 100): number {
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > maxScore) return maxScore;
  return Math.round(value * 10) / 10;
}

export function determineGrade(
  average: number,
  scale: GradingScalePreset = 'standard',
): string {
  if (scale === 'honors') {
    if (average >= 93) return 'A+';
    if (average >= 85) return 'A';
    if (average >= 78) return 'B+';
    if (average >= 70) return 'B';
    if (average >= 60) return 'C';
    if (average >= 50) return 'D';
    return 'F';
  }

  if (average >= 85) return 'A';
  if (average >= 75) return 'B';
  if (average >= 65) return 'C';
  if (average >= 50) return 'D';
  return 'F';
}

export function calculateBroadsheet(input: BroadsheetInput): ClassBroadsheet {
  const maxScore = input.maxScorePerSubject ?? 100;
  const passThreshold = input.passThreshold ?? 50;
  const scale: GradingScalePreset = input.scale ?? 'standard';
  const subjectCount = Math.max(input.subjects.length, 1);
  const maxPossible = subjectCount * maxScore;

  const computed = input.students.map((student) => {
    const normalizedScores = input.subjects.map((_, idx) =>
      clampScore(student.scores[idx] ?? 0, maxScore),
    );
    const total = normalizedScores.reduce((sum, score) => sum + score, 0);
    const rawAverage = maxPossible > 0 ? (total / maxPossible) * 100 : 0;
    const average = Math.round(rawAverage * 10) / 10;

    return {
      id: student.id,
      name: student.name.trim() || 'Unnamed Student',
      scores: normalizedScores,
      total: Math.round(total * 10) / 10,
      maxPossible,
      average,
      letterGrade: determineGrade(average, scale),
      passed: average >= passThreshold,
      rank: 1,
    };
  });

  // Standard competition ranking (1, 2, 2, 4) based on total descending
  const sortedByScore = computed
    .map((row, idx) => ({ idx, total: row.total }))
    .sort((a, b) => b.total - a.total);

  let currentRank = 1;
  for (let i = 0; i < sortedByScore.length; i += 1) {
    if (i > 0 && sortedByScore[i].total < sortedByScore[i - 1].total) {
      currentRank = i + 1;
    }
    computed[sortedByScore[i].idx].rank = currentRank;
  }

  const totalAverageSum = computed.reduce((sum, row) => sum + row.average, 0);
  const classAverage =
    computed.length > 0 ? Math.round((totalAverageSum / computed.length) * 10) / 10 : 0;
  const highestAverage =
    computed.length > 0 ? Math.max(...computed.map((row) => row.average)) : 0;
  const passCount = computed.filter((row) => row.passed).length;
  const passRate =
    computed.length > 0 ? Math.round((passCount / computed.length) * 100) : 0;

  return {
    id: input.id,
    school: input.school,
    title: input.title,
    term: input.term,
    educator: input.educator,
    subjects: input.subjects,
    maxScorePerSubject: maxScore,
    passThreshold,
    scale,
    rows: computed,
    classAverage,
    highestAverage,
    passCount,
    passRate,
  };
}
