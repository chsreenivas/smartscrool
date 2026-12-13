interface WatchedVideo {
  shorts: { title: string; description?: string | null; category: string };
}

export function buildQuizContext(views: WatchedVideo[], category?: string) {
  const relevant = category
    ? views.filter(v => v.shorts.category.toLowerCase() === category.toLowerCase())
    : views;
  const source = relevant.length >= 3 ? 'history' : 'general';
  const topics = category || [...new Set(relevant.map(v => v.shorts.category))].join(', ') || 'Science & Technology';
  const instruction = 'Generate 5 multiple-choice questions. Each question must have 4 options, exactly one correct answer (index 0-3), an explanation, and a category.';
  const summaries = relevant.map(v => `- ${v.shorts.title} (${v.shorts.category})${v.shorts.description ? ': ' + v.shorts.description : ''}`).join('\n');
  const prompt = source === 'history'
    ? `A student watched these educational videos recently:\n${summaries}\n\n${instruction} Cover the key topics from these videos with educational, thought-provoking questions.`
    : `Create a simple beginner-friendly educational quiz about ${topics}. The student does not have enough watched videos for a personalized quiz. Do not claim the questions come from watched videos.\n\n${instruction}`;
  return { source, prompt };
}
