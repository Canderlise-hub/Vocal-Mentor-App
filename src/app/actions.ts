
'use server';

import { spbPersonaFeedback, SpbPersonaFeedbackOutput } from '@/ai/flows/spb-persona-feedback';
import { summarizeSkills } from '@/ai/flows/skill-summarization';
import { z } from 'zod';

const ActionInputSchema = z.object({
  audioDataUri: z.string(),
  name: z.string(),
  musicType: z.string(),
});

export async function getAiFeedback(input: { 
  audioDataUri: string;
  name: string;
  musicType: string;
 }): Promise<({success: true} & SpbPersonaFeedbackOutput & {strengths?: string; weaknesses?: string}) | {success: false, error: string}> {
  try {
    const validatedInput = ActionInputSchema.parse(input);

    const personaFeedback = await spbPersonaFeedback({
      audioDataUri: validatedInput.audioDataUri,
      name: validatedInput.name,
      musicType: validatedInput.musicType,
    });

    if (!personaFeedback.singingDetected) {
      return {
        success: true,
        ...personaFeedback
      };
    }

    if (!personaFeedback.feedback) {
      throw new Error('Failed to get feedback from persona.');
    }
    
    const skillsSummary = await summarizeSkills({
      feedback: personaFeedback.feedback,
    });

    return {
      success: true,
      singingDetected: personaFeedback.singingDetected,
      feedback: personaFeedback.feedback,
      score: personaFeedback.score,
      strengths: skillsSummary.strengths,
      weaknesses: skillsSummary.weaknesses,
      pitchSummary: personaFeedback.pitchSummary,
      pitchAnalysis: personaFeedback.pitchAnalysis,
    };
  } catch (error) {
    console.error('Error in getAiFeedback:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input.' };
    }
    return { success: false, error: 'An unexpected error occurred. Please try again.' };
  }
}
