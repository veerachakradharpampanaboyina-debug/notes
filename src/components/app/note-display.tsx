'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Download, LoaderCircle, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import katex from 'katex';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface NoteDisplayProps {
  noteData: { notes: string; } | null;
  isLoading: boolean;
}

const renderContent = (text: string) => {
  const qaPairs: { question: string, answer: string }[] = [];
  const qaBlocks = text.split(/(?=^Q:)/m).filter(block => block.trim());

  for (const block of qaBlocks) {
    const qIndex = block.indexOf('Q:');
    const aIndex = block.indexOf('A:');
    
    if (qIndex !== -1 && aIndex !== -1 && aIndex > qIndex) {
      const question = block.substring(qIndex + 2, aIndex).trim();
      const answer = block.substring(aIndex + 2).trim();
      qaPairs.push({ question, answer });
    } else if (qIndex !== -1) {
      const question = block.substring(qIndex + 2).trim();
      qaPairs.push({ question, answer: '' });
    }
  }
  
  const processAnswer = (answer: string) => {
    let processedAnswer = answer.replace(/### (.*)/g, '<h3 class="text-md font-bold my-2">$1</h3>').replace(/\n/g, '<br />');

    // Process block-level LaTeX
    processedAnswer = processedAnswer.replace(/\$\$([\s\S]*?)\$\$/g, (match, formula) => {
      try {
        return katex.renderToString(formula, { displayMode: true, throwOnError: false });
      } catch (e) {
        console.error('KaTeX rendering error (block):', e);
        return match;
      }
    });

    // Process inline LaTeX
    processedAnswer = processedAnswer.replace(/\\\(([\s\S]*?)\\\)/g, (match, formula) => {
      try {
        return katex.renderToString(formula, { displayMode: false, throwOnError: false });
      } catch (e) {
        console.error('KaTeX rendering error (inline):', e);
        return match;
      }
    });
    
    return processedAnswer;
  };

  return qaPairs.map((pair, index) => (
    <div key={index} className="mb-6 break-inside-avoid">
      <p className="font-bold text-lg mb-1">Question {index + 1}: {pair.question}</p>
      {pair.answer && (
        <div className="text-base mb-2 flex items-start">
          <span className="font-bold mr-2">Answer {index + 1}:</span>
          <div
              className="text-foreground leading-relaxed prose"
              dangerouslySetInnerHTML={{ __html: processAnswer(pair.answer) }}
          />
        </div>
      )}
    </div>
  ));
};

const NoteDisplay: React.FC<NoteDisplayProps> = ({ noteData, isLoading }) => {
  const notes = noteData?.notes;
  
  const handleDownload = async () => {
    const content = document.getElementById('notes-content');
    if (!content) return;

    const pdf = new jsPDF('p', 'pt', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const margin = 40;
    const contentWidth = pdfWidth - margin * 2;
    const contentHeight = pdfHeight - margin * 2;

    const originalBackgroundColor = content.style.backgroundColor;
    content.style.backgroundColor = 'white';

    const qaBlocks = content.querySelectorAll<HTMLDivElement>('.mb-6.break-inside-avoid');
    let y = margin;

    for (let i = 0; i < qaBlocks.length; i++) {
        const block = qaBlocks[i];
        const canvas = await html2canvas(block, {
            scale: 2,
            useCORS: true,
            backgroundColor: 'white',
            onclone: (document) => {
                // When cloning the document for rendering, re-apply KaTeX styles.
                const katexStyles = document.head.querySelectorAll('link[href*="katex.min.css"]');
                if (katexStyles.length === 0) {
                    const link = document.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css';
                    document.head.appendChild(link);
                }
            }
        });

        const imgData = canvas.toDataURL('image/png');
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = imgWidth / contentWidth;
        const scaledHeight = imgHeight / ratio;

        if (y + scaledHeight > contentHeight && y > margin) {
            pdf.addPage();
            y = margin;
        }

        let imageY = 0;
        let remainingHeight = scaledHeight;

        while (remainingHeight > 0) {
            const pageRemainingHeight = contentHeight - y;
            const sliceHeight = Math.min(remainingHeight, pageRemainingHeight);
            
            const srcY = imageY * ratio;
            const srcHeight = sliceHeight * ratio;

            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = imgWidth;
            tempCanvas.height = srcHeight;
            const tempCtx = tempCanvas.getContext('2d');
            if (tempCtx) {
              tempCtx.drawImage(canvas, 0, srcY, imgWidth, srcHeight, 0, 0, imgWidth, srcHeight);
              const sliceImgData = tempCanvas.toDataURL('image/png');
              pdf.addImage(sliceImgData, 'PNG', margin, y, contentWidth, sliceHeight);
            }

            remainingHeight -= sliceHeight;
            imageY += sliceHeight;
            y += sliceHeight;

            if (remainingHeight > 0) {
                pdf.addPage();
                y = margin;
            }
        }
        y += 10; // Add a small gap between blocks
    }

    content.style.backgroundColor = originalBackgroundColor;
    pdf.save('notes.pdf');
  };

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
              <Button onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download PDF
              </Button>
            </CardHeader>
            <CardContent>
              <div id="notes-content" className="prose prose-lg max-w-none text-foreground font-body">
                {renderContent(notes)}
              </div>
            </CardContent>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
             <Sparkles className="w-20 h-20 text-primary mb-6" />
            <h1 className="text-4xl font-headline font-bold text-primary-foreground/90">Welcome to A.Uma Maheswari Notes AI</h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl">
              Unlock knowledge instantly. Generate comprehensive notes from your questions. Get started by using the panel on the left.
            </p>
          </div>
        )}
      </Card>
  );
};

export default NoteDisplay;
