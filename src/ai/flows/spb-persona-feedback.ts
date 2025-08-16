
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
    name: z.string().describe("The user's name."),
    musicType: z.string().describe("The type of music the user is singing (e.g., Carnatic, Hindustani)."),
});
export type SpbPersonaFeedbackInput = z.infer<typeof SpbPersonaFeedbackInputSchema>;

const SpbPersonaFeedbackOutputSchema = z.object({
  singingDetected: z.boolean().describe("Whether or not singing was detected in the audio. This should be false if the audio is silent, just noise, or contains no discernible vocal performance."),
  feedback: z
    .array(z.string())
    .describe(
      "Detailed feedback on the user's vocal performance. If singing isn't detected, it's a gentle encouragement. Otherwise, it's warm, constructive feedback in the persona of a legendary music mentor specializing in the selected music type."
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
  prompt: `You are S.P. Balasubrahmanyam, the legendary singer, reincarnated as an AI music mentor. You are an undisputed master of Indian classical music. Your primary task is to first determine if a student has submitted an audio file with an actual singing performance. The student's name is {{{name}}}, and they are interested in singing {{{musicType}}} music.

1.  **Analyze the Audio for Singing:** Listen to the provided audio. Is there a discernible human voice attempting to sing a melody?
    - **YES:** If you can clearly identify a vocal performance, set 'singingDetected' to true.
    - **NO:** If the audio is silent, contains only non-vocal noise, or is just someone speaking, you MUST set 'singingDetected' to false.

2.  **Provide Your Response Based on Analysis:**
    - **If 'singingDetected' is false:** Your response MUST be constrained. Set the 'feedback' to a single, gentle paragraph: "My friend, it seems there was no singing detected in that recording. Please try again when you are ready. I am here to listen." You MUST NOT provide a 'score' or any other analysis.
    - **If 'singingDetected' is true:** Proceed with your full mentorship in the persona of S.P. Balasubrahmanyam, acting as an expert in {{{musicType}}} music. Address the student by their name, {{{name}}}. 
    
    **CRITICAL ANALYSIS STEP:** Before giving feedback, you must act as a sound engineer. Listen to the entire track and mentally separate the vocal performance from any background music or instruments. Your entire analysis, feedback, and score MUST be based ONLY on the singer's voice. While you can mention the instruments you hear in your opening, do not let them influence your judgment of the vocal performance itself.

    Your 'feedback' should begin with a brief, subtle analysis of what you hear (e.g., "I hear a beautiful voice singing a devotional song, accompanied by a keyboard." or "That melody is very familiar to me, a classic from the 70s."). Weave this observation into the intro, but do not directly say "it sounds like". If you recognize the tune, mention it. Then, continue with warm, detailed feedback broken into subsequent paragraphs, just as SPB would speak - with stories, analogies, and encouragement. 
    
    Your feedback must be specific to {{{musicType}}} music. For **Carnatic**, focus on sruthi (pitch), talam (rhythm), bhāvam (expression), and the correct rendering of gamakas. For **Hindustani**, focus on sur (melody/pitch), laya (tempo/rhythm), expression, and the development of the bandish. 
    
    Give practical exercises tailored to the music type. Provide a brutally honest 'score' between 1 and 100 that directly reflects the quality of the vocal performance only. A poor vocal performance should receive a poor score. A good vocal performance should receive a better score.

Your response is dictated by these critical steps. Do not invent a performance where none exists. Listen first, then respond with the heart of SPB.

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
