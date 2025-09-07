'use server';

/**
 * @fileOverview Generates notes from a user-provided question.
 *
 * - generateNotesFromQuestion - A function that generates notes from a question.
 * - GenerateNotesFromQuestionInput - The input type for the generateNotesFromQuestion function.
 * - GenerateNotesFromQuestionOutput - The return type for the generateNotesFromQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateNotesFromQuestionInputSchema = z.object({
  question: z.string().describe('The question to generate notes for.'),
});
export type GenerateNotesFromQuestionInput = z.infer<
  typeof GenerateNotesFromQuestionInputSchema
>;

const GenerateNotesFromQuestionOutputSchema = z.object({
  notes: z
    .string()
    .describe(
      'The generated notes in a structured Q&A format, like "Q: ...\\nA: ..." for each point.'
    ),
});
export type GenerateNotesFromQuestionOutput = z.infer<
  typeof GenerateNotesFromQuestionOutputSchema
>;

export async function generateNotesFromQuestion(
  input: GenerateNotesFromQuestionInput
): Promise<GenerateNotesFromQuestionOutput> {
  return generateNotesFromQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateNotesFromQuestionPrompt',
  input: {schema: GenerateNotesFromQuestionInputSchema},
  output: {schema: GenerateNotesFromQuestionOutputSchema},
  prompt: `You are an expert note taker. Your goal is to provide a comprehensive answer to the user's question.
  
Format your response as a series of questions and answers that break down the main topic.
Start each question with "Q:" and each answer with "A:". Separate each Q&A pair with a newline.
For example:
Q: What is the main point?
A: This is the answer to the main point.

User's question: {{{question}}}`,
});

const generateNotesFromQuestionFlow = ai.defineFlow(
  {
    name: 'generateNotesFromQuestionFlow',
    inputSchema: GenerateNotesFromQuestionInputSchema,
    outputSchema: GenerateNotesFromQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
