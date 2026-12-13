# Project rules

- Keep quiz prompt selection in the history function’s quiz-context module and test its history threshold and category fallback; new learners must still be able to take a quiz.
- AI calls go to Groq (OpenAI-compatible) only from edge functions via GROQ_API_KEY, shared helper in supabase/functions/_shared/groq.ts; the key must never reach browser code.
- Show safe recovery text on quiz failures rather than raw service errors; users must retain a way back to watching.
