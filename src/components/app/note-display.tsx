'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Download, LoaderCircle, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface NoteDisplayProps {
  notes: string | null;
  isLoading: boolean;
}

const renderContentWithImages = (text: string) => {
  const paragraphs = text.split('\n').filter(p => p.trim() !== '');
  let imageCounter = 0;
  return paragraphs.map((p, index) => (
    <React.Fragment key={index}>
      <p className="mb-4 text-justify leading-relaxed">{p}</p>
      {(index + 1) % 3 === 0 && index < paragraphs.length - 1 && (
        <div className={`my-8 clear-both ${imageCounter++ % 2 === 0 ? 'float-right ml-6' : 'float-left mr-6'} w-full sm:w-1/3 print-hide`}>
          <Image
            src={`https://picsum.photos/400/300?random=${index}`}
            alt="Related context image"
            width={400}
            height={300}
            className="rounded-lg shadow-md aspect-[4/3] object-cover"
            data-ai-hint="nature abstract"
          />
        </div>
      )}
    </React.Fragment>
  ));
};

const NoteDisplay: React.FC<NoteDisplayProps> = ({ notes, isLoading }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="flex-1 p-4 md:p-6 print-container">
      <Card className="h-full w-full min-h-[calc(100vh-2rem)] shadow-lg border-2 border-primary/20">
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
                {renderContentWithImages(notes)}
              </div>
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
    </main>
  );
};

export default NoteDisplay;
