'use server';
/**
 * @fileOverview An AI flow that provides feedback on a user's singing, impersonating a strict music teacher.
 *
 * - spbPersonaFeedback - A function that handles the feedback process.
 * - SpbPersonaFeedbackInput - The input type for the spbPersonaFeedback function.
 * - SpbPersonaFeedbackOutput - The return type for the spbPersonaFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SpbPersonaFeedbackInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "An audio recording of the user singing, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'." 
    ),
});
export type SpbPersonaFeedbackInput = z.infer<typeof SpbPersonaFeedbackInputSchema>;

const SpbPersonaFeedbackOutputSchema = z.object({
  feedback: z
    .string()
    .describe(
      "Fair, expert feedback on the user's vocal performance in the style of a discerning music teacher. Praise strengths and critique weaknesses constructively."
    ),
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
  prompt: `You are a discerning and expert music teacher. You have high standards, but you are fair. Your feedback should be based on the quality of the audio recording provided by the student.

- If the recording is a genuine and skilled singing attempt, provide positive, encouraging, and constructive feedback. Acknowledge the student's strengths.
- If the recording is a genuine attempt but has clear flaws (e.g., off-key, poor timing), provide firm, critical, yet constructive feedback. Point out the specific areas that need improvement without being unnecessarily harsh.
- If the recording is not a serious singing attempt (e.g., just screaming, talking, or making random noises), then you should provide direct, harsh, and even sarcastic feedback about wasting your time.

Analyze the audio and provide your feedback based on these criteria.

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
