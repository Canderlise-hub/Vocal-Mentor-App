
'use server';

import { spbPersonaFeedback, SpbPersonaFeedbackOutput } from '@/ai/flows/spb-persona-feedback';
import { summarizeSkills } from '@/ai/flows/skill-summarization';
import { generateExercise, GenerateExerciseOutput } from '@/ai/flows/generate-exercise';
import { z } from 'zod';
import { auth, db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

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
      return { success: false, error: 'User not authenticated.' };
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

    // Save session to Firestore
    await addDoc(collection(db, 'sessions'), {
      userId: user.uid,
      createdAt: serverTimestamp(),
      score: personaFeedback.score,
      feedback: personaFeedback.feedback,
      pitchSummary: personaFeedback.pitchSummary,
      pitchAnalysis: personaFeedback.pitchAnalysis,
      strengths: skillsSummary.strengths,
      weaknesses: skillsSummary.weaknesses,
      musicType: validatedInput.musicType,
    });
    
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

export async function getSessionHistory() {
    const user = auth.currentUser;
    if (!user) {
        throw new Error("User not authenticated.");
    }
    // This is a placeholder for a more robust implementation with firebase-admin on the backend
    // For client-side fetching, we will do it directly on the history page.
    return [];
}
