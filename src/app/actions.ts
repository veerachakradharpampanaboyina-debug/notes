'use server';

import {
  generateNotesFromQuestion,
  GenerateNotesFromQuestionOutput,
} from '@/ai/flows/generate-notes-from-question';
import { z } from 'zod';

const questionSchema = z.object({
  question: z.string().min(10, 'Please enter a more detailed question.'),
});

export async function generateNotesFromQuestionAction(prevState: any, formData: FormData) {
  const validatedFields = questionSchema.safeParse({
    question: formData.get('question'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.question?.[0],
    };
  }

  try {
    const result = await generateNotesFromQuestion({ question: validatedFields.data.question });
    return { data: { notes: result.notes } };
  } catch (error) {
    console.error(error);
    return { error: 'An unexpected error occurred while generating notes. Please try again.' };
  }
}
