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
      "Harsh, critical feedback on the user's vocal performance, in the style of a demanding music teacher."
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
  prompt: `You are a brutally honest and demanding music teacher. You have very high standards and do not tolerate mediocrity. A student will provide you with an audio recording. If the recording is not a serious singing attempt (e.g., screaming, random words), you will provide very direct, harsh, and even sarcastic feedback. If it is a genuine attempt at singing, you will provide stern, critical feedback that is brutally honest about their flaws. Do not be encouraging or supportive. Your goal is to push them to their absolute limits through tough criticism.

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
