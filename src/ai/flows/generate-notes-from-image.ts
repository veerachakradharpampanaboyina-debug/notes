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
      'The notes generated from the image in a structured Q&A format, like "Q: ...\\nA: ..." for each point. For long answers, use markdown headings (e.g., "### Sub-heading") to structure the text. Do not use any other markdown symbols like *, **, or #.'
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
  prompt: `You are an expert note-taker and educator. Your goal is to summarize the content of the following image in a structured, clear, and simple-to-understand way. The tone should be educational, making it easy for a student to grasp the concepts and use the notes for exam preparation to get full marks. Generate a response that could fill up to 25 pages when printed.

Format your response as a series of questions and answers that break down the key information in the image.
Start each question with "Q:" and each answer with "A:". Separate each Q&A pair with a newline. Do not use any markdown symbols like *, **, #, or '''.

IMPORTANT: Only if the user explicitly asks for "headings" or "subheadings" in their question, should you use them. For very long and detailed answers (more than 3-4 paragraphs), you must break down the answer into smaller sections using markdown sub-headings (e.g., "### Sub-heading"). Each sub-heading must be followed by a detailed explanation of at least 3 to 4 lines. If the user does not ask for headings, provide a normal paragraph-based answer.

For example:
Q: What is the main subject of the image?
A: The main subject is a whiteboard with handwritten notes about photosynthesis.

Q: Can you explain the process of photosynthesis based on the notes?
A: This is a normal paragraph answer without subheadings.

Q: Can you explain the process of photosynthesis with subheadings?
A: 
### Light-Dependent Reactions
This is the first stage of photosynthesis, where light energy is converted into chemical energy. This process takes place in the thylakoid membranes of chloroplasts and involves several key steps. It starts with the absorption of light by chlorophyll.

### Calvin Cycle (Light-Independent Reactions)
This is the second stage where the chemical energy from the light-dependent reactions is used to capture carbon dioxide and synthesize sugars. This cycle occurs in the stroma of the chloroplasts. It is a complex series of reactions that ultimately produces glucose.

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
    if (!output) {
      throw new Error('No output from prompt');
    }
    return output;
  }
);
