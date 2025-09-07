'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Download, LoaderCircle, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GenerateNotesFromQuestionOutput } from '@/ai/flows/generate-notes-from-question';
import Image from 'next/image';

interface NoteDisplayProps {
  noteData: GenerateNotesFromQuestionOutput | null;
  isLoading: boolean;
}

const renderContent = (text: string) => {
  const lines = text.split('\n').filter(line => line.trim() !== '');
  const qaPairs = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('Q:')) {
      const question = lines[i].substring(2).trim();
      let answer = '';
      
      if (lines[i + 1] && lines[i+1].startsWith('A:')) {
        let j = i + 1;
        while (j < lines.length && !lines[j].startsWith('Q:')) {
          answer += lines[j] + '\n';
          j++;
        }
        answer = answer.substring(2).trim(); 
        i = j - 1;
      } else {
        answer = 'No answer provided.';
        i++;
      }
      
      qaPairs.push({ question, answer });
    }
  }

  return qaPairs.map((pair, index) => (
    <div key={index} className="mb-6">
      <p className="font-semibold text-lg mb-1 text-primary">Question {index + 1}: {pair.question}</p>
      <div className="font-semibold text-lg mb-2 text-primary flex items-start">
        <span className="text-muted-foreground mr-2">Answer {index + 1}:</span>
        <div
            className="text-muted-foreground leading-relaxed prose-p:my-2 prose-headings:my-4 prose-headings:font-semibold prose-headings:text-foreground"
            dangerouslySetInnerHTML={{ __html: pair.answer.replace(/### (.*)/g, '<h3 class="text-md font-medium">$1</h3>').replace(/\n/g, '<br />') }}
        />
      </div>
    </div>
  ));
};


const NoteDisplay: React.FC<NoteDisplayProps> = ({ noteData, isLoading }) => {
  const handlePrint = () => {
    window.print();
  };

  const notes = noteData?.notes;
  const diagram = noteData?.diagram;

  return (
      <Card className="h-full w-full min-h-[calc(100vh-2rem)] shadow-lg border-2 border-primary/20 print-container">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <LoaderCircle className="w-16 h-16 animate-spin text-primary mb-4" />
            <h2 className="text-2xl font-headline text-primary-foreground">Generating Notes...</h2>
            <p className="text-muted-foreground mt-2">The AI is working its magic. Please wait a moment.</p>
          </div>
        ) : notes ? (
          <>
            <CardHeader className="flex flex-row items-center justify-between print-hide">
              <CardTitle className="font-headline text-3xl text-primary-foreground/80">Your Generated Notes</CardTitle>
              <Button onClick={handlePrint} variant="secondary">
                <Download className="mr-2" />
                Download PDF
              </Button>
            </CardHeader>
            <CardContent>
              <div className="prose prose-lg max-w-none text-foreground font-body">
                {renderContent(notes)}
              </div>
              {diagram && (
                <div className="mt-8">
                  <h3 className="text-2xl font-bold mb-4 text-primary">Block Diagram</h3>
                  <div className="relative aspect-video w-full overflow-hidden rounded-md border">
                    <Image src={diagram} alt="Generated block diagram" layout="fill" objectFit="contain" />
                  </div>
                </div>
              )}
            </CardContent>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
             <Sparkles className="w-20 h-20 text-primary mb-6" />
            <h1 className="text-4xl font-headline font-bold text-primary-foreground/90">Welcome to A.Uma Maheswari Notes AI</h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl">
              Unlock knowledge instantly. Generate comprehensive notes from your questions or images. Get started by using the panel on the left.
            </p>
          </div>
        )}
      </Card>
  );
};

export default NoteDisplay;
