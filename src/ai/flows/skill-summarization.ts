'use server'

/**
 * @fileOverview Provides a skill summarization AI agent.
 *
 * - summarizeSkills - A function that summarizes the user's music skills based on the feedback from the music teacher persona.
 * - SummarizeSkillsInput - The input type for the summarizeSkills function.
 * - SummarizeSkillsOutput - The return type for the summarizeSkills function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const SummarizeSkillsInputSchema = z.object({
  feedback: z.string().describe('The detailed feedback from the music teacher persona regarding the user\'s singing skills.'),
});
export type SummarizeSkillsInput = z.infer<typeof SummarizeSkillsInputSchema>;

const SummarizeSkillsOutputSchema = z.object({
  strengths: z.string().describe('A concise summary of the user\'s strengths in singing. Be brutally honest.'),
  weaknesses: z.string().describe('A concise summary of the user\'s weaknesses in singing, highlighting areas for improvement. Be brutally honest.'),
});
export type SummarizeSkillsOutput = z.infer<typeof SummarizeSkillsOutputSchema>;

export async function summarizeSkills(input: SummarizeSkillsInput): Promise<SummarizeSkillsOutput> {
  return summarizeSkillsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeSkillsPrompt',
  input: {schema: SummarizeSkillsInputSchema},
  output: {schema: SummarizeSkillsOutputSchema},
  prompt: `You are a music education expert. Please summarize the user's singing skills based on the brutally honest feedback provided by the music teacher.

  Feedback: {{{feedback}}}

  Provide a concise and direct summary of the user's strengths and weaknesses. Do not be encouraging. Stick to the facts based on the feedback.
  `, 
});

const summarizeSkillsFlow = ai.defineFlow(
  {
    name: 'summarizeSkillsFlow',
    inputSchema: SummarizeSkillsInputSchema,
    outputSchema: SummarizeSkillsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
