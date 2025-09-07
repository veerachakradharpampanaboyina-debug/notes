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
  notes: z.string().describe('The notes generated from the image.'),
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
  prompt: `You are an expert note-taker. Generate notes summarizing the content of the following image.  Be concise and focus on the key points.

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
