'use client';

import { useState } from 'react';
import NoteGenerator from '@/components/app/note-generator';
import NoteDisplay from '@/components/app/note-display';
import { useToast } from '@/hooks/use-toast';

export default function AppPage() {
  const [notes, setNotes] = useState<string | null>(null);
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
      <div className="bg-muted/40 p-4 border-r">
        <NoteGenerator
          setNotes={setNotes}
          setIsLoading={setIsLoading}
          setError={handleSetError}
        />
      </div>
      <div className="p-4">
        <NoteDisplay notes={notes} isLoading={isLoading} />
      </div>
    </div>
  );
}
