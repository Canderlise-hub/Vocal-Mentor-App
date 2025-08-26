
'use server';

/**
 * @fileOverview Generates a targeted vocal exercise for a user based on their weaknesses.
 * This flow creates a simple musical phrase, generates an audio demonstration of it,
 * and provides instructions for the user to practice.
 *
 * - generateExercise - A function that handles the exercise generation process.
 * - GenerateExerciseInput - The input type for the generateExercise function.
 * - GenerateExerciseOutput - The return type for the generateExercise function.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'zod';
import wav from 'wav';

// Define Zod schema for the input, which is the user's identified weaknesses
const GenerateExerciseInputSchema = z.object({
  weaknesses: z.string().describe("The user's areas for improvement, e.g., 'pitch accuracy', 'breath control'."),
  musicType: z.string().describe("The user's selected music type (Carnatic or Hindustani)."),
});
export type GenerateExerciseInput = z.infer<typeof GenerateExerciseInputSchema>;

// Define Zod schema for the structured exercise output
const ExerciseSchema = z.object({
    title: z.string().describe("A short, descriptive title for the exercise. For example, 'Swaras Practice in Mayamalavagowla' or 'Basic Alankar Practice'."),
    notes: z.string().describe("The musical notes of the exercise in a simple, readable format. For example: 'Sa Ri Ga Ma | Pa Dha Ni Sa' or 'S R G, R G M, G M P'"),
    instructions: z.string().describe("A brief, one-sentence instruction for the user. For example: 'Sing these notes slowly, focusing on hitting each pitch accurately.' or 'Try to maintain a steady breath while you sing this phrase.'"),
    mentorIntro: z.string().describe("A short, encouraging sentence from the mentor persona introducing the exercise. For example: 'Here is a small exercise to help with your pitch.' or 'Let's try this together to work on your breathing.'"),
    audioPrompt: z.string().describe("The text prompt to be used for Text-to-Speech generation. This should contain only the musical notes to be sung, separated by commas for pacing. For example: 'Sa, Ri, Ga, Ma, Pa, Dha, Ni, Sa'."),
});

// Define Zod schema for the full output, which includes the exercise and the generated audio
const GenerateExerciseOutputSchema = z.object({
  exercise: ExerciseSchema,
  audioDataUri: z.string().describe("The generated audio of the mentor singing the exercise, as a base64 encoded data URI."),
});
export type GenerateExerciseOutput = z.infer<typeof GenerateExerciseOutputSchema>;

// Exported wrapper function to be called by the application
export async function generateExercise(input: GenerateExerciseInput): Promise<GenerateExerciseOutput> {
  return generateExerciseFlow(input);
}

// Define the prompt for generating the exercise structure
const exercisePrompt = ai.definePrompt({
    name: 'generateExercisePrompt',
    input: { schema: GenerateExerciseInputSchema },
    output: { schema: ExerciseSchema },
    prompt: `
        You are a legendary music mentor. Based on the user's weaknesses in {{{musicType}}} music, create a simple, targeted vocal exercise.

        Weaknesses: {{{weaknesses}}}

        Generate a title, the notes for the exercise, a simple instruction, a short intro from you, and a clean audio prompt containing only the notes to be sung.
        The exercise should be very basic, consisting of a few notes (e.g., a simple scale or alankar).
        The audioPrompt MUST ONLY contain the notes, separated by commas, to ensure correct pacing for the TTS model.
    `,
});

// Define the main flow
const generateExerciseFlow = ai.defineFlow(
  {
    name: 'generateExerciseFlow',
    inputSchema: GenerateExerciseInputSchema,
    outputSchema: GenerateExerciseOutputSchema,
  },
  async (input) => {
    // Step 1: Generate the structured exercise data (title, notes, etc.)
    const { output: exercise } = await exercisePrompt(input);
    if (!exercise) {
        throw new Error("Failed to generate exercise structure.");
    }

    // Step 2: Generate the audio for the exercise using a TTS model
    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      prompt: exercise.audioPrompt,
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' }, // Using a standard male voice
          },
        },
      },
    });

    if (!media?.url) {
      throw new Error('TTS model failed to return audio.');
    }
    
    // The TTS model returns raw PCM data, which needs to be converted to a playable format like WAV
    const pcmData = Buffer.from(media.url.substring(media.url.indexOf(',') + 1), 'base64');
    const wavData = await toWav(pcmData);
    const audioDataUri = 'data:audio/wav;base64,' + wavData;

    // Step 3: Return the final combined output
    return {
      exercise,
      audioDataUri,
    };
  }
);


/**
 * Converts raw PCM audio data into a WAV file format.
 * @param pcmData The raw PCM audio buffer from the TTS model.
 * @returns A Promise that resolves with the base64-encoded string of the WAV file.
 */
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const buffers: any[] = [];
    writer.on('error', reject);
    writer.on('data', (chunk) => buffers.push(chunk));
    writer.on('end', () => resolve(Buffer.concat(buffers).toString('base64')));

    writer.write(pcmData);
    writer.end();
  });
}
