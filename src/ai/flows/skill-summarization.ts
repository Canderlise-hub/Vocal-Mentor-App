// use server'

/**
 * @fileOverview Provides a skill summarization AI agent.
 *
 * - summarizeSkills - A function that summarizes the user's music skills based on the feedback from the SPB persona.
 * - SummarizeSkillsInput - The input type for the summarizeSkills function.
 * - SummarizeSkillsOutput - The return type for the summarizeSkills function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeSkillsInputSchema = z.object({
  feedback: z.string().describe('The detailed feedback from the SPB persona regarding the user\'s singing skills.'),
});
export type SummarizeSkillsInput = z.infer<typeof SummarizeSkillsInputSchema>;

const SummarizeSkillsOutputSchema = z.object({
  strengths: z.string().describe('A concise summary of the user\'s strengths in singing.'),
  weaknesses: z.string().describe('A concise summary of the user\'s weaknesses in singing, highlighting areas for improvement.'),
});
export type SummarizeSkillsOutput = z.infer<typeof SummarizeSkillsOutputSchema>;

export async function summarizeSkills(input: SummarizeSkillsInput): Promise<SummarizeSkillsOutput> {
  return summarizeSkillsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeSkillsPrompt',
  input: {schema: SummarizeSkillsInputSchema},
  output: {schema: SummarizeSkillsOutputSchema},
  prompt: `You are a music education expert. Please summarize the user's singing skills based on the feedback provided by the SPB persona.

  Feedback: {{{feedback}}}

  Provide a concise summary of the user's strengths and weaknesses, highlighting key areas to focus on for improvement.  Make sure to follow the output schema.
  Remember to be encouraging.
  `, // Ensure this is valid Handlebars templating syntax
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
