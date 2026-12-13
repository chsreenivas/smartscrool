import { describe, expect, it } from 'vitest';
import { buildQuizContext } from '../../supabase/functions/generate-history-quiz/quiz-context';

const video = (category = 'Science') => ({ shorts: { title: 'How plants grow', description: 'Photosynthesis basics', category } });
describe('personalized quiz fallback', () => {
  it('offers a simple AI quiz with no watched videos', () => {
    const result = buildQuizContext([]);
    expect(result.source).toBe('general');
    expect(result.prompt).toContain('simple beginner-friendly');
    expect(result.prompt).toContain('Science & Technology');
  });
  it('offers a starter quiz with fewer than three watched videos', () => {
    expect(buildQuizContext([video(), video()]).source).toBe('general');
  });
  it('uses watched video content with at least three videos', () => {
    const result = buildQuizContext([video(), video(), video()]);
    expect(result.source).toBe('history');
    expect(result.prompt).toContain('Photosynthesis basics');
  });
  it('uses the chosen category when it has no watched videos', () => {
    const result = buildQuizContext([video(), video(), video()], 'Math');
    expect(result.source).toBe('general');
    expect(result.prompt).toContain('about Math');
    expect(result.prompt).not.toContain('Photosynthesis');
  });
});
