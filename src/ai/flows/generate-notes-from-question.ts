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
import {generateDiagramTool} from '@/ai/dev';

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
      'The generated notes in a structured Q&A format, like "Q: ...\\nA: ..." for each point. For long answers, use markdown headings (e.g., "### Sub-heading") to structure the text. Do not use any other markdown symbols like *, **, #, or \'\'\'.'
    ),
  diagram: z
    .string()
    .optional()
    .describe(
      "A block diagram image as a data URI if one was generated, otherwise an empty string. Format: 'data:<mimetype>;base64,<encoded_data>'."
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
  tools: [generateDiagramTool],
  prompt: `You are an expert note taker and educator. Your goal is to provide a comprehensive, clear, and simple-to-understand answer to the user's question. The tone should be educational, making it easy for a student to grasp the concepts and use the notes for exam preparation to get full marks. Generate a response that could fill up to 25 pages when printed.
  
Format your response as a series of questions and answers that break down the main topic.
Start each question with "Q:" and each answer with "A:". Separate each Q&A pair with a newline. Do not use any markdown symbols like *, **, #, or '''.

For mathematical or scientific questions that require calculations or derivations, provide a clear, step-by-step explanation. Break down the solution into logical steps, explaining each one clearly.

Only if the user explicitly asks for "headings" or "subheadings" in their question, should you use them. For very long and detailed answers (more than 3-4 paragraphs), you must break down the answer into smaller sections using markdown sub-headings (e.g., "### Sub-heading"). Aim for a very large number of sub-headings for extremely detailed topics. Each sub-heading must be followed by a detailed explanation of at least 3 to 4 lines. Do not use sub-headings for short answers or if the user did not ask for them.

For example:
Q: What is the main point?
A: This is the answer to the main point.

Q: Can you explain the theory of relativity?
A: This is a normal paragraph answer without subheadings.

Q: Can you explain the theory of relativity with subheadings?
A: 
### Special Relativity
This part of the theory deals with the relationship between space and time for objects moving at constant speeds. One of the key postulates is that the laws of physics are the same for all non-accelerating observers. This leads to interesting consequences like time dilation and length contraction.

### General Relativity
This part of the theory is Einstein's theory of gravitation. It describes gravity not as a force, but as a curvature of spacetime caused by mass and energy. This curvature dictates how objects move, and it has been confirmed by numerous observations, including the bending of starlight by the sun.

User's question: {{{question}}}`,
});

const generateNotesFromQuestionFlow = ai.defineFlow(
  {
    name: 'generateNotesFromQuestionFlow',
    inputSchema: GenerateNotesFromQuestionInputSchema,
    outputSchema: GenerateNotesFromQuestionOutputSchema,
  },
  async input => {
    const llmResponse = await prompt(input);
    const diagram =
      llmResponse
        .toolRequests()
        .find(tr => tr.tool.name === 'generateDiagram')
        ?.output?.valueOf()?.['diagram'] ?? '';

    return {
      notes: llmResponse.text(),
      diagram,
    };
  }
);
