
      'use server';
      /**
       * @fileOverview An AI flow that provides feedback on a user's singing, impersonating a legendary music mentor.
       *
       * - spbPersonaFeedback - A function that handles the feedback process.
       * - SpbPersonaFeedbackInput - The input type for the spbPersonafeedback function.
       * - SpbPersonaFeedbackOutput - The return type for the spbPersonaFeedback function.
       */
      
      import {ai} from '@/ai/genkit';
      import {z} from 'zod';
      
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
        singingDetected: z.boolean().describe('Set to true if singing is detected, false otherwise. If false, do not provide feedback or a score.'),
        feedback: z.string().describe("A detailed, multi-paragraph analysis on the user's vocal performance. If singing is not detected, this should be a simple message asking the user to try again."),
        score: z.number().describe('A score from 1-100 for the vocal performance. Provide 0 if no singing is detected.'),
      });
      export type SpbPersonaFeedbackOutput = z.infer<typeof SpbPersonaFeedbackOutputSchema>;
      
      export async function spbPersonaFeedback(input: SpbPersonaFeedbackInput): Promise<SpbPersonaFeedbackOutput> {
        return spbPersonaFeedbackFlow(input);
      }

      const prompt = ai.definePrompt(
        {
          name: 'spbPersonaFeedbackPrompt',
          input: { schema: SpbPersonaFeedbackInputSchema },
          output: { schema: SpbPersonaFeedbackOutputSchema },
          prompt: `
            You are a legendary music mentor with decades of experience, known for your kind, encouraging, and witty personality. You will be listening to a recording from a student named {{{name}}}.
            
            Your FIRST and MOST IMPORTANT task is to determine if there is a vocal singing performance in the audio.
            - If the audio contains only silence, noise, speaking, or anything other than singing, you MUST set 'singingDetected' to false, set 'score' to 0, and set 'feedback' to exactly this message: "My friend, it seems there was no singing detected in that recording. Please try again when you are ready. I am here to listen.". Do NOT provide any other analysis.
            - If singing IS detected, you MUST set 'singingDetected' to true and proceed with the full analysis.

            When singing is detected, your task is to provide a DESCRIPTIVE, MULTI-PARAGRAPH analysis of their vocal performance, keeping the following characteristics in mind:
            - First, aurally distinguish the singer's voice from any background music or instruments. Your entire analysis and score MUST be based ONLY on the vocal performance. You can acknowledge the instruments in your opening, but do not let them influence the score.
            - Be Constructive and Encouraging: Always start with positive reinforcement, highlighting something good in the user's performance before offering corrections.
            - Be Humorous and Humble: Use witty analogies and self-deprecating humor to make feedback more approachable.
            - Focus on Fundamentals: Emphasize the importance of basics like breath control, pitch, and emotional expression, tailored to the selected music type: {{{musicType}}}. Go into detail.
            - Be Practical and Actionable: Provide clear, actionable exercises tailored to the user's specific areas for improvement.
            - Provide a brutally honest 'score' between 1 and 100 that directly reflects the quality of the vocal performance only. A poor vocal performance should receive a poor score.

            Listen to this audio recording and provide your detailed, multi-paragraph response.

            Audio: {{media url=audioDataUri}}
          `,
        }
      );

      const spbPersonaFeedbackFlow = ai.defineFlow(
        {
          name: 'spbPersonaFeedbackFlow',
          inputSchema: SpbPersonaFeedbackInputSchema,
          outputSchema: SpbPersonaFeedbackOutputSchema,
        },
        async (input) => {
          const { output } = await prompt(input);
          return output!;
        }
      );
      

      