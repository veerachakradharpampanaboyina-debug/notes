'use client';

import React, { useEffect, useTransition, useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { generateNotesFromQuestionAction, generateNotesFromImageAction } from '@/app/actions';
import { LoaderCircle, Upload } from 'lucide-react';
import { Logo } from './icons';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';

interface NoteGeneratorProps {
  setNoteData: (data: { notes: string } | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  hasNotes: boolean;
}

function SubmitButton({ children, icon }: { children: React.ReactNode, icon?: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <LoaderCircle className="animate-spin" /> : (icon ? icon : null)}
      {children}
    </Button>
  );
}

const NoteGenerator: React.FC<NoteGeneratorProps> = ({ setNoteData, setIsLoading, setError }) => {
  const [isQuestionPending, startQuestionTransition] = useTransition();
  const [isImagePending, startImageTransition] = useTransition();
  
  const [questionState, questionAction] = useActionState(generateNotesFromQuestionAction, { error: undefined, data: undefined });
  const [imageState, imageAction] = useActionState(generateNotesFromImageAction, { error: undefined, data: undefined });
  
  const questionFormRef = React.useRef<HTMLFormElement>(null);
  const imageFormRef = React.useRef<HTMLFormElement>(null);

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    setIsLoading(isQuestionPending || isImagePending);
  }, [isQuestionPending, isImagePending, setIsLoading]);

  useEffect(() => {
    if (questionState?.data) {
      setNoteData(questionState.data);
      setError(null);
      questionFormRef.current?.reset();
    }
    if (questionState?.error) {
      setError(questionState.error);
      setNoteData(null);
    }
  }, [questionState, setNoteData, setError]);
  
  useEffect(() => {
    if (imageState?.data) {
      setNoteData(imageState.data);
      setError(null);
      imageFormRef.current?.reset();
      setImagePreview(null);
      setSelectedFile(null);
    }
    if (imageState?.error) {
      setError(imageState.error);
      setNoteData(null);
    }
  }, [imageState, setNoteData, setError]);


  const handleQuestionSubmit = (formData: FormData) => {
    setNoteData(null);
    startQuestionTransition(() => questionAction(formData));
  };
  
  const handleImageSubmit = (formData: FormData) => {
    if (!selectedFile) {
        setError("Please select an image file first.");
        return;
    }
    formData.set('image', selectedFile);
    setNoteData(null);
    startImageTransition(() => imageAction(formData));
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };


  return (
    <div className="flex flex-col h-full">
        <div className="flex items-center gap-2 p-2">
          <Logo className="w-8 h-8 text-primary" />
          <h2 className="text-lg font-headline font-semibold text-foreground">Notes AI</h2>
        </div>
      
        <Tabs defaultValue="question" className="w-full flex-1">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="question">Question</TabsTrigger>
            <TabsTrigger value="image">Image</TabsTrigger>
          </TabsList>
          <TabsContent value="question">
            <Card className="border-0 shadow-none bg-transparent">
              <CardHeader>
                <CardTitle>Ask a Question</CardTitle>
                <CardDescription>Generate notes by asking a question on any topic.</CardDescription>
                <p className="text-sm text-muted-foreground pt-2">
                  <strong>Note:</strong> If you want an answer with side headings, please specify that in your question (e.g., "with 5 side headings").
                </p>
              </CardHeader>
              <CardContent>
                <form ref={questionFormRef} action={handleQuestionSubmit} className="space-y-4">
                  <Textarea
                    name="question"
                    placeholder="e.g., Explain the theory of relativity in simple terms with 5 side headings."
                    className="min-h-[200px]"
                    required
                  />
                  {questionState?.error && <p className="text-sm text-destructive">{questionState.error}</p>}
                  <div className="flex flex-col space-y-2">
                    <SubmitButton>Generate Notes</SubmitButton>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="image">
            <Card className="border-0 shadow-none bg-transparent">
              <CardHeader>
                <CardTitle>Upload an Image</CardTitle>
                <CardDescription>Generate notes from an image of a document or whiteboard.</CardDescription>
              </CardHeader>
              <CardContent>
                 <form ref={imageFormRef} action={handleImageSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="image-upload" className="block text-sm font-medium text-muted-foreground">Image Preview</label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md">
                        <div className="space-y-1 text-center">
                            {imagePreview ? (
                                <img src={imagePreview} alt="Image preview" className="max-h-40 mx-auto rounded-md" />
                            ) : (
                                <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                            )}
                            <div className="flex text-sm text-muted-foreground justify-center">
                                <label htmlFor="image-upload" className="relative cursor-pointer bg-background rounded-md font-medium text-primary hover:text-primary/80 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-ring">
                                    <span>Upload a file</span>
                                    <Input id="image-upload" name="image" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                                </label>
                            </div>
                             <p className="text-xs text-muted-foreground">{selectedFile ? selectedFile.name : 'PNG, JPG, GIF up to 10MB'}</p>
                        </div>
                    </div>
                  </div>
                  {imageState?.error && <p className="text-sm text-destructive">{imageState.error}</p>}
                  <SubmitButton>Generate from Image</SubmitButton>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className='p-2 mt-auto'>
            <p className='text-xs text-muted-foreground text-center'>&copy; A.Uma Maheswari Notes AI</p>
        </div>
    </div>
  );
};

export default NoteGenerator;
