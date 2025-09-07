'use client';

import React, { useEffect, useTransition, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { generateNotesFromQuestionAction } from '@/app/actions';
import { Download, LoaderCircle } from 'lucide-react';
import { Logo } from './icons';
import { GenerateNotesFromQuestionOutput } from '@/ai/flows/generate-notes-from-question';

interface NoteGeneratorProps {
  setNoteData: (data: GenerateNotesFromQuestionOutput | null) => void;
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

const NoteGenerator: React.FC<NoteGeneratorProps> = ({ setNoteData, setIsLoading, setError, hasNotes }) => {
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
  
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col h-full">
        <div className="flex items-center gap-2 p-2">
          <Logo className="w-8 h-8 text-primary" />
          <h2 className="text-lg font-headline font-semibold text-foreground">Notes AI</h2>
        </div>
      
        <Card className="border-0 shadow-none bg-transparent">
          <CardHeader>
            <CardTitle>Ask a Question</CardTitle>
            <CardDescription>Generate notes by asking a question on any topic.</CardDescription>
             <p className="text-sm text-muted-foreground pt-2">
              <strong>Note:</strong> If you want an answer with side headings, please specify the number of headings you want in your question.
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
                {hasNotes && (
                  <Button onClick={handlePrint} variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    Download PDF
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <div className='p-2 mt-auto'>
            <p className='text-xs text-muted-foreground text-center'>&copy; A.Uma Maheswari Notes AI</p>
        </div>
    </div>
  );
};

export default NoteGenerator;
