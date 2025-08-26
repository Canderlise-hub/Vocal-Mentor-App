
'use server';

import { spbPersonaFeedback, SpbPersonaFeedbackOutput } from '@/ai/flows/spb-persona-feedback';
import { summarizeSkills } from '@/ai/flows/skill-summarization';
import { generateExercise, GenerateExerciseOutput } from '@/ai/flows/generate-exercise';
import { z } from 'zod';
import { auth } from '@/lib/firebase';

const ActionInputSchema = z.object({
  audioDataUri: z.string(),
  name: z.string(),
  musicType: z.string(),
});

type FeedbackResponse = ({success: true} & SpbPersonaFeedbackOutput & {strengths?: string; weaknesses?: string}) | {success: false, error: string};
type ExerciseResponse = ({success: true} & GenerateExerciseOutput) | {success: false, error:string};

export async function getAiFeedback(input: { 
  audioDataUri: string;
  name: string;
  musicType: string;
 }): Promise<FeedbackResponse> {
  try {
    const validatedInput = ActionInputSchema.parse(input);
    const user = auth.currentUser;

    if (!user) {
      // This check is important, but client-side state handling should prevent this from being the primary gate.
      // The auth state might not be immediately available on the server.
    }

    // Can be a full performance analysis or feedback on a specific exercise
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
    
    // Only summarize skills for a full performance, not an exercise attempt
    const skillsSummary = await summarizeSkills({
      feedback: personaFeedback.feedback,
    });

    const responsePayload = {
      success: true,
      ...personaFeedback,
      strengths: skillsSummary.strengths,
      weaknesses: skillsSummary.weaknesses,
    };
    
    return responsePayload;

  } catch (error) {
    console.error('Error in getAiFeedback:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input.' };
    }
    return { success: false, error: 'An unexpected error occurred. Please try again.' };
  }
}

export async function getPracticeExercise(input: {
  weaknesses: string;
  musicType: string;
}): Promise<ExerciseResponse> {
  try {
    const exerciseData = await generateExercise(input);
    return {
      success: true,
      ...exerciseData,
    }
  } catch (error) {
    console.error('Error in getPracticeExercise:', error);
    return { success: false, error: 'Failed to generate a practice exercise. Please try again.' };
  }
}
