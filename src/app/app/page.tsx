'use client';

import { useState } from 'react';
import NoteGenerator from '@/components/app/note-generator';
import NoteDisplay from '@/components/app/note-display';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

export default function AppPage() {
  const [noteData, setNoteData] = useState<{ notes: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSetError = (error: string | null) => {
    setError(error);
  };

  return (
    <>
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
      <AlertDialog open={!!error} onOpenChange={(open) => !open && setError(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>An Error Occurred</AlertDialogTitle>
            <AlertDialogDescription>
              {error}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setError(null)}>
              Close
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
