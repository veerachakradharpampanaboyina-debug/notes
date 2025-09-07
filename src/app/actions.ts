
'use server';

import {
  generateNotesFromImage,
  GenerateNotesFromImageInput,
} from '@/ai/flows/generate-notes-from-image';
import {
  generateNotesFromQuestion,
  GenerateNotesFromQuestionOutput,
} from '@/ai/flows/generate-notes-from-question';
import { z } from 'zod';

const questionSchema = z.object({
  question: z.string().min(10, 'Please enter a more detailed question.'),
});

const imageSchema = z.object({
  photoDataUri: z.string().startsWith('data:image', 'Invalid image format.'),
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
    return { data: result };
  } catch (error) {
    console.error(error);
    return { error: 'An unexpected error occurred while generating notes. Please try again.' };
  }
}

export async function generateNotesFromImageAction(prevState: any, formData: FormData) {
  const validatedFields = imageSchema.safeParse({
    photoDataUri: formData.get('photoDataUri'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.photoDataUri?.[0],
    };
  }

  try {
    const result = await generateNotesFromImage({ photoDataUri: validatedFields.data.photoDataUri });
    return { data: { notes: result.notes, diagram: undefined } };
  } catch (error) {
    console.error(error);
    return { error: 'An unexpected error occurred while processing the image. Please try again.' };
  }
}
