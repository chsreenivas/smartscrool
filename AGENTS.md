# Project rules

- Keep quiz prompt selection in the history function’s quiz-context module and test its history threshold and category fallback; new learners must still be able to take a quiz.
- Call the AI Gateway SDK only in server functions, with generated Deno declarations in the shared directory; credentials must never reach browser code.
- Show safe recovery text on quiz failures rather than raw service errors; users must retain a way back to watching.
