'use server';

/**
 * @fileOverview Generates notes from an image using Genkit.
 *
 * - generateNotesFromImage - A function that generates notes from an image.
 * - GenerateNotesFromImageInput - The input type for the generateNotesFromImage function.
 * - GenerateNotesFromImageOutput - The return type for the generateNotesFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateNotesFromImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo to generate notes from, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateNotesFromImageInput = z.infer<
  typeof GenerateNotesFromImageInputSchema
>;

const GenerateNotesFromImageOutputSchema = z.object({
  notes: z
    .string()
    .describe(
      'The notes generated from the image in a structured Q&A format, like "Q: ...\\nA: ..." for each point.'
    ),
});
export type GenerateNotesFromImageOutput = z.infer<
  typeof GenerateNotesFromImageOutputSchema
>;

export async function generateNotesFromImage(
  input: GenerateNotesFromImageInput
): Promise<GenerateNotesFromImageOutput> {
  return generateNotesFromImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateNotesFromImagePrompt',
  input: {schema: GenerateNotesFromImageInputSchema},
  output: {schema: GenerateNotesFromImageOutputSchema},
  prompt: `You are an expert note-taker. Your goal is to summarize the content of the following image in a structured and informative way.

Format your response as a series of questions and answers that break down the key information in the image.
Start each question with "Q:" and each answer with "A:". Separate each Q&A pair with a newline.
For example:
Q: What is the main subject of the image?
A: The main subject is a whiteboard with handwritten notes.

Image: {{media url=photoDataUri}}`,
});

const generateNotesFromImageFlow = ai.defineFlow(
  {
    name: 'generateNotesFromImageFlow',
    inputSchema: GenerateNotesFromImageInputSchema,
    outputSchema: GenerateNotesFromImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
