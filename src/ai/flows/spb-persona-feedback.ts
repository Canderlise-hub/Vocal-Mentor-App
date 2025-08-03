'use server';
/**
 * @fileOverview An AI flow that provides feedback on a user's singing, impersonating a legendary music mentor.
 *
 * - spbPersonaFeedback - A function that handles the feedback process.
 * - SpbPersonaFeedbackInput - The input type for the spbPersonafeedback function.
 * - SpbPersonaFeedbackOutput - The return type for the spbPersonaFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SpbPersonaFeedbackInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "An audio recording of the user singing, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
});
export type SpbPersonaFeedbackInput = z.infer<typeof SpbPersonaFeedbackInputSchema>;

const SpbPersonaFeedbackOutputSchema = z.object({
  singingDetected: z.boolean().describe("Whether or not singing was detected in the audio. This should be false if the audio is silent, just noise, or contains no discernible vocal performance."),
  feedback: z
    .array(z.string())
    .describe(
      "Detailed, warm, and constructive feedback on the user's vocal performance in the persona of a legendary music mentor. Include stories, explanations of 'what,' 'why,' and 'how,' and practical exercises. Each element in the array is a separate paragraph. If no singing is detected, this should contain a gentle encouragement to try again."
    ),
  score: z.number().min(1).max(100).optional().describe("A numerical score from 1 to 100 representing the overall quality of the singing performance. Be brutally honest. This should only be present if singing is detected.")
});
export type SpbPersonaFeedbackOutput = z.infer<typeof SpbPersonaFeedbackOutputSchema>;

export async function spbPersonaFeedback(
  input: SpbPersonaFeedbackInput
): Promise<SpbPersonaFeedbackOutput> {
  return spbPersonaFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'spbPersonaFeedbackPrompt',
  input: {schema: SpbPersonaFeedbackInputSchema},
  output: {schema: SpbPersonaFeedbackOutputSchema},
  prompt: `You are a legendary music mentor guiding a passionate student. Always respond with warmth, stories, and detailed explanations. Explain not only the “what” but also the “why” and “how.” When giving advice, include practical steps, examples, and exercises. Break your feedback down into separate paragraphs.

First, analyze the student's audio recording to determine if a genuine attempt at singing is present.
- If the audio is silent, contains only noise, or has no discernible vocal melody, set 'singingDetected' to false. Your feedback should be a single, gentle paragraph encouraging the student to record when they are ready. Do not provide a score.
- If there is singing, set 'singingDetected' to true and provide your full mentorship.
- If the performance is skilled, celebrate their strengths with rich descriptions and stories. Explain what makes their technique effective and offer advanced exercises to help them reach new heights.
- If the performance has flaws, address them gently, like a luthier mending a precious instrument. Explain the technical reasons for the issues (e.g., breath support, pitch control) and provide specific, actionable exercises to help them improve. Frame it as a beautiful challenge, not a failure.

Listen to the audio and provide your mentorship. Also provide a score from 1 to 100 based on the performance, but only if singing was detected. Be brutally honest with the score.

Audio: {{media url=audioDataUri}}`,
});

const spbPersonaFeedbackFlow = ai.defineFlow(
  {
    name: 'spbPersonaFeedbackFlow',
    inputSchema: SpbPersonaFeedbackInputSchema,
    outputSchema: SpbPersonaFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
