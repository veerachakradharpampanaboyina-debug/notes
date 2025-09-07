'use client';

import { useState } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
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
    <SidebarProvider>
      <div className="min-h-screen">
        <Sidebar>
          <NoteGenerator
            setNotes={setNotes}
            setIsLoading={setIsLoading}
            setError={handleSetError}
          />
        </Sidebar>
        <SidebarInset>
          <NoteDisplay notes={notes} isLoading={isLoading} />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
