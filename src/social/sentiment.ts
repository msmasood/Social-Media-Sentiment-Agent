export interface SentimentResult {
  text: string;
  score: number;
}

export function analyzeSample(texts: string[]): SentimentResult[] {
  // Trivial sentiment scoring ported from src/social/sentiment.py:
  // positive (0.9) if 'love' in text, negative (-0.8) if 'terrible' in text
  return texts.map((text) => {
    const lower = text.toLowerCase();
    let score = 0.0;
    if (lower.includes('love')) {
      score = 0.9;
    }
    if (lower.includes('terrible')) {
      score = -0.8;
    }
    return { text, score };
  });
}
