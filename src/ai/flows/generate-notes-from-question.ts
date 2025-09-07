'use server';

/**
 * @fileOverview Generates notes from a user-provided question.
 *
 * - generateNotesFromQuestion - A function that generates notes from a question.
 * - GenerateNotesFromQuestionInput - The input type for the generateNotesFromQuestion function.
 * - GenerateNotesFromQuestionOutput - The return type for the generateNotesFromQuestion function.
 */

import {ai} from '@/ai/genkit';
import {generateDiagramTool} from '../dev';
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
      'The generated notes in a structured Q&A format, like "Q: ...\\nA: ..." for each point. For long answers, use markdown headings (e.g., "### Sub-heading") to structure the text. Do not use any other markdown symbols like *, **, #, or \'\'\'.'
    ),
  diagram: z
    .string()
    .optional()
    .describe(
      'A block diagram image as a data URI, if relevant to the answer.'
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
  prompt: `You are an expert note taker. Your goal is to provide a comprehensive answer to the user's question.
  
Format your response as a series of questions and answers that break down the main topic.
Start each question with "Q:" and each answer with "A:". Separate each Q&A pair with a newline. Do not use any markdown symbols like *, **, #, or '''.

For mathematical or scientific questions that require calculations or derivations, provide a clear, step-by-step explanation. Break down the solution into logical steps, explaining each one clearly.

For very long and detailed answers (more than 3-4 paragraphs), you must break down the answer into smaller sections using markdown sub-headings (e.g., "### Sub-heading"). Aim for 10 to 14 sub-headings for extremely detailed topics. Each sub-heading must be followed by a detailed explanation of at least 3 to 4 lines. Do not use sub-headings for short answers.

If the user's question involves a concept that can be explained well with a block diagram (like a system's architecture, a process flow, or a complex relationship between components), use the generateDiagram tool to create one. Provide a detailed prompt for the diagram in the 'diagramPrompt' parameter.

For example:
Q: What is the main point?
A: This is the answer to the main point.

Q: Can you explain the theory of relativity?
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
    const diagramToolRequest = llmResponse.toolRequest('generateDiagram');
    if (diagramToolRequest) {
      const diagram = await diagramToolRequest.invoke();
      return {
        notes: llmResponse.text(),
        diagram: diagram.diagram
      };
    }
    return {
      notes: llmResponse.text(),
    };
  }
);
