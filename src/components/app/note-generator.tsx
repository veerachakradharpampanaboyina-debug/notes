'use client';

import React, { useEffect, useTransition, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { generateNotesFromQuestionAction } from '@/app/actions';
import { LoaderCircle } from 'lucide-react';
import { Logo } from './icons';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';

interface NoteGeneratorProps {
  setNoteData: (data: { notes: string } | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  hasNotes: boolean;
}

function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <LoaderCircle className="animate-spin" /> : children}
    </Button>
  );
}

const NoteGenerator: React.FC<NoteGeneratorProps> = ({ setNoteData, setIsLoading, setError }) => {
  const [isPending, startTransition] = useTransition();
  const [questionState, questionAction] = useActionState(generateNotesFromQuestionAction, { error: undefined, data: undefined });
  const questionFormRef = React.useRef<HTMLFormElement>(null);

  useEffect(() => {
    setIsLoading(isPending);
  }, [isPending, setIsLoading]);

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

  const handleQuestionSubmit = (formData: FormData) => {
    setNoteData(null);
    startTransition(() => questionAction(formData));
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
                 <div className="space-y-4">
                  <Input type="file" accept="image/*" />
                  <Button className="w-full">Generate from Image</Button>
                </div>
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
