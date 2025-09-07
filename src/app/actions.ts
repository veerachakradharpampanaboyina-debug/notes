'use server';

import {
  generateNotesFromQuestion,
} from '@/ai/flows/generate-notes-from-question';
import {
  generateNotesFromImage,
} from '@/ai/flows/generate-notes-from-image';
import { z } from 'zod';

const questionSchema = z.object({
  question: z.string().min(10, 'Please enter a more detailed question.'),
});

const imageSchema = z.object({
  image: z.instanceof(File),
});

async function fileToDataUri(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return `data:${file.type};base64,${buffer.toString('base64')}`;
}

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

export async function generateNotesFromImageAction(prevState: any, formData: FormData) {
  const validatedFields = imageSchema.safeParse({
    image: formData.get('image'),
  });

  if (!validatedFields.success) {
    return {
      error: "Please select an image file.",
    };
  }

  try {
    const photoDataUri = await fileToDataUri(validatedFields.data.image);
    const result = await generateNotesFromImage({ photoDataUri });
    return { data: { notes: result.notes } };
  } catch (error) {
    console.error(error);
    return { error: 'An unexpected error occurred while generating notes from the image. Please try again.' };
  }
}
