'use client';

import { useState } from 'react';
import NoteGenerator from '@/components/app/note-generator';
import NoteDisplay from '@/components/app/note-display';
import { useToast } from '@/hooks/use-toast';
import { GenerateNotesFromQuestionOutput } from '@/ai/flows/generate-notes-from-question';

export default function AppPage() {
  const [noteData, setNoteData] = useState<GenerateNotesFromQuestionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSetError = (error: string | null) => {
    if (error) {
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: error,
      });
    }
  };

  return (
    <div className="grid md:grid-cols-[350px_1fr] min-h-screen">
      <div className="bg-muted/40 p-4 border-r print-hide">
        <NoteGenerator
          setNoteData={setNoteData}
          setIsLoading={setIsLoading}
          setError={handleSetError}
          hasNotes={!!noteData}
        />
      </div>
      <div className="p-4">
        <NoteDisplay noteData={noteData} isLoading={isLoading} />
      </div>
    </div>
  );
}
