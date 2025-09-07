'use server';
/**
 * @fileOverview A plant problem diagnosis AI agent.
 *
 * - diagnosePlant - A function that handles the plant diagnosis process.
 * - DiagnosePlantInput - The input type for the diagnosePlant function.
 * - DiagnosePlantOutput - The return type for the diagnosePlant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDiagramInputSchema = z.object({
  diagramPrompt: z
    .string()
    .describe('A detailed prompt for generating a block diagram.'),
});
export type GenerateDiagramInput = z.infer<typeof GenerateDiagramInputSchema>;

const GenerateDiagramOutputSchema = z.object({
  diagram: z
    .string()
    .describe(
      "The generated block diagram image as a data URI. Format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateDiagramOutput = z.infer<typeof GenerateDiagramOutputSchema>;

export async function generateDiagram(
  input: GenerateDiagramInput
): Promise<GenerateDiagramOutput> {
  return generateDiagramFlow(input);
}

const generateDiagramFlow = ai.defineFlow(
  {
    name: 'generateDiagramFlow',
    inputSchema: GenerateDiagramInputSchema,
    outputSchema: GenerateDiagramOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `Generate a clear and simple block diagram for the following concept: ${input.diagramPrompt}. The diagram should be easy to understand, with clear labels and connections. Use a clean and modern style.`,
    });
    if (!media.url) {
      throw new Error('Image generation failed');
    }
    return {diagram: media.url};
  }
);

export const generateDiagramTool = ai.defineTool(
  {
    name: 'generateDiagram',
    description:
      'Generates a block diagram when a visual explanation is necessary to answer a question. Use this tool if the user asks for a diagram or if the topic is complex and best explained visually (e.g., system architecture, process flows).',
    inputSchema: GenerateDiagramInputSchema,
    outputSchema: GenerateDiagramOutputSchema,
  },
  async input => {
    return generateDiagram(input);
  }
);
