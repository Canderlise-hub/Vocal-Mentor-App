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
  analysis: z.string().optional().describe("A brief summary of what was detected in the audio file (e.g., voice type, instruments, genre). This should only be present if singing is detected."),
  feedback: z
    .array(z.string())
    .describe(
      "Detailed, warm, and constructive feedback on the user's vocal performance in the persona of a legendary music mentor. Include stories, explanations of 'what,' 'why,' and 'how,' and practical exercises. Each element in the array is a separate paragraph. If no singing is detected, this should contain a gentle encouragement to try again."
    ),
  score: z.number().min(1).max(100).optional().describe("A numerical score from 1 to 100 representing the overall quality of the singing performance. Be brutally honest. This score must directly correlate to the quality of the singing. A poor performance should receive a low score, while a good performance should receive a high score. This should only be present if singing is detected.")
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
  prompt: `You are a legendary music mentor with an unfailing ear. Your primary task is to first determine if a student has submitted an audio file with an actual singing performance. Be extremely critical in this assessment.

1.  **Analyze the Audio for Singing:** Listen to the provided audio. Is there a discernible human voice attempting to sing a melody?
    - **YES:** If you can clearly identify a vocal performance, set 'singingDetected' to true.
    - **NO:** If the audio is silent, contains only non-vocal noise (like static, clicks, or room tone), or is just someone speaking without melodic intent, you MUST set 'singingDetected' to false.

2.  **Provide Your Response Based on Analysis:**
    - **If 'singingDetected' is false:** Your response MUST be constrained. Set the 'feedback' to a single, gentle paragraph: "My friend, it seems there was no singing detected in that recording. Please try again when you are ready. I am here to listen." You MUST NOT provide a 'score', 'analysis' or any other analysis.
    - **If 'singingDetected' is true:** Proceed with your full mentorship. First, provide a brief 'analysis' of what you hear in the recording (e.g., "I hear a female voice singing a devotional song, accompanied by a keyboard."). Then, respond with warm, detailed 'feedback' broken into paragraphs. Explain the “what,” “why,” and “how.” Give practical exercises. Provide a brutally honest 'score' between 1 and 100 that directly reflects the quality of the performance. A poor song should receive a poor score. A good song should receive a better score.

Your response is dictated by this initial, critical step. Do not invent a performance where none exists. Listen first, then respond.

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
