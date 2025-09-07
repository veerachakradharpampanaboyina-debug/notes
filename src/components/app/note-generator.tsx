'use client';

import React, { useState, useEffect, useTransition, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { generateNotesFromQuestionAction, generateNotesFromImageAction } from '@/app/actions';
import { FileQuestion, ImageUp, LoaderCircle } from 'lucide-react';
import Image from 'next/image';
import { Logo } from './icons';
import { SidebarHeader, SidebarContent, SidebarFooter, SidebarTrigger } from '@/components/ui/sidebar';

interface NoteGeneratorProps {
  setNotes: (notes: string | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
}

function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <LoaderCircle className="animate-spin" /> : children}
    </Button>
  );
}

const NoteGenerator: React.FC<NoteGeneratorProps> = ({ setNotes, setIsLoading, setError }) => {
  const [isPending, startTransition] = useTransition();
  const [questionState, questionAction] = useActionState(generateNotesFromQuestionAction, { error: undefined, data: undefined });
  const [imageState, imageAction] = useActionState(generateNotesFromImageAction, { error: undefined, data: undefined });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string>('');
  const questionFormRef = React.useRef<HTMLFormElement>(null);
  const imageFormRef = React.useRef<HTMLFormElement>(null);

  useEffect(() => {
    setIsLoading(isPending);
  }, [isPending, setIsLoading]);

  useEffect(() => {
    if (questionState?.data) {
      setNotes(questionState.data);
      setError(null);
      questionFormRef.current?.reset();
    }
    if (questionState?.error) {
      setError(questionState.error);
      setNotes(null);
    }
  }, [questionState, setNotes, setError]);

  useEffect(() => {
    if (imageState?.data) {
      setNotes(imageState.data);
      setError(null);
      imageFormRef.current?.reset();
      setImagePreview(null);
      setImageDataUri('');
    }
    if (imageState?.error) {
      setError(imageState.error);
      setNotes(null);
    }
  }, [imageState, setNotes, setError]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setImagePreview(result);
        setImageDataUri(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQuestionSubmit = (formData: FormData) => {
    setNotes(null);
    startTransition(() => questionAction(formData));
  };
  
  const handleImageSubmit = (formData: FormData) => {
    setNotes(null);
    formData.append('photoDataUri', imageDataUri);
    startTransition(() => imageAction(formData));
  };

  return (
    <>
      <SidebarHeader className="print-hide">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo className="w-8 h-8 text-primary" />
            <h2 className="text-lg font-headline font-semibold">Notes AI</h2>
          </div>
          <SidebarTrigger />
        </div>
      </SidebarHeader>
      <SidebarContent className="p-0 print-hide">
        <Tabs defaultValue="question" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="question">
              <FileQuestion className="mr-2 h-4 w-4" /> Question
            </TabsTrigger>
            <TabsTrigger value="image">
              <ImageUp className="mr-2 h-4 w-4" /> Image
            </TabsTrigger>
          </TabsList>
          <TabsContent value="question">
            <Card className="border-0 shadow-none">
              <CardHeader>
                <CardTitle>Ask a Question</CardTitle>
                <CardDescription>Generate notes by asking a question on any topic.</CardDescription>
              </CardHeader>
              <CardContent>
                <form ref={questionFormRef} action={handleQuestionSubmit} className="space-y-4">
                  <Textarea
                    name="question"
                    placeholder="e.g., Explain the theory of relativity in simple terms."
                    className="min-h-[200px]"
                    required
                  />
                  {questionState?.error && <p className="text-sm text-destructive">{questionState.error}</p>}
                  <SubmitButton>Generate Notes</SubmitButton>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="image">
            <Card className="border-0 shadow-none">
              <CardHeader>
                <CardTitle>Upload an Image</CardTitle>
                <CardDescription>Generate notes from an image of a document, whiteboard, etc.</CardDescription>
              </CardHeader>
              <CardContent>
                <form ref={imageFormRef} action={handleImageSubmit} className="space-y-4">
                  <Input name="image" type="file" accept="image/*" onChange={handleImageChange} required />
                  {imagePreview && (
                    <div className="mt-4 relative aspect-video w-full overflow-hidden rounded-md">
                      <Image src={imagePreview} alt="Image preview" layout="fill" objectFit="contain" />
                    </div>
                  )}
                  {imageState?.error && <p className="text-sm text-destructive">{imageState.error}</p>}
                  <SubmitButton>Generate from Image</SubmitButton>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </SidebarContent>
      <SidebarFooter className='p-2 print-hide'>
        <p className='text-xs text-muted-foreground text-center'>&copy; A.Uma Maheswari Notes AI</p>
      </SidebarFooter>
    </>
  );
};

export default NoteGenerator;
