
'use server';

import { spbPersonaFeedback } from '@/ai/flows/spb-persona-feedback';
import { summarizeSkills } from '@/ai/flows/skill-summarization';
import { z } from 'zod';

const ActionInputSchema = z.object({
  audioDataUri: z.string(),
  name: z.string(),
  // language: z.string(), // Language is now defaulted
  musicType: z.string(),
});

export async function getAiFeedback(input: { 
  audioDataUri: string;
  name: string;
  // language: string;
  musicType: string;
 }) {
  try {
    const validatedInput = ActionInputSchema.parse(input);

    const personaFeedback = await spbPersonaFeedback({
      audioDataUri: validatedInput.audioDataUri,
      name: validatedInput.name,
      language: "Hindi", // Default language to Hindi
      musicType: validatedInput.musicType,
    });

    if (!personaFeedback.feedback) {
      throw new Error('Failed to get feedback from persona.');
    }

    if (!personaFeedback.singingDetected || personaFeedback.languageMismatch) {
      return {
        success: true,
        feedback: personaFeedback.feedback,
        singingDetected: personaFeedback.singingDetected,
        languageMismatch: personaFeedback.languageMismatch,
      };
    }

    const skillsSummary = await summarizeSkills({
      feedback: personaFeedback.feedback.join('\\n\\n'),
    });

    return {
      success: true,
      singingDetected: true,
      languageMismatch: false,
      feedback: personaFeedback.feedback,
      score: personaFeedback.score,
      strengths: skillsSummary.strengths,
      weaknesses: skillsSummary.weaknesses,
    };
  } catch (error) {
    console.error('Error in getAiFeedback:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input.' };
    }
    return { success: false, error: 'An unexpected error occurred. Please try again.' };
  }
}
