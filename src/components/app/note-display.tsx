'use client';

import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Download, LoaderCircle, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import jsPDF from 'jspdf';
import katex from 'katex';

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
    <div key={index} className="mb-6 break-inside-avoid qa-block">
      <p className="font-bold text-lg mb-1">Question {index + 1}: {pair.question}</p>
      {pair.answer && (
        <div className="text-base mb-2 flex items-start">
          <span className="font-bold mr-2">Answer {index + 1}:</span>
          <div
              className="text-foreground leading-relaxed prose-p:my-2 prose-headings:my-4 prose-headings:font-bold prose-headings:text-foreground"
              dangerouslySetInnerHTML={{ __html: processAnswer(pair.answer) }}
          />
        </div>
      )}
    </div>
  ));
};

const NoteDisplay: React.FC<NoteDisplayProps> = ({ noteData, isLoading }) => {
  const notes = noteData?.notes;
  
  const handleDownload = () => {
    if (!notes) return;

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4'
    });

    const margin = 40;
    const pageHeight = pdf.internal.pageSize.getHeight();
    const contentWidth = pdf.internal.pageSize.getWidth() - margin * 2;
    let y = margin;
    const paraSpacing = 10;

    const addText = (text: string, size: number, isBold = false, isLatex = false) => {
      pdf.setFontSize(size);
      pdf.setFont(undefined, isBold ? 'bold' : 'normal');

      // Basic handling for special characters in LaTeX, more may be needed
      const processedText = isLatex ? text.replace(/\\/g, '') : text;

      const lines = pdf.splitTextToSize(processedText, contentWidth);
      for (const line of lines) {
        if (y + size > pageHeight - margin) {
          pdf.addPage();
          y = margin;
        }
        pdf.text(line, margin, y);
        y += size * 1.2;
      }
    };
    
    const qaPairs: { question: string, answer: string }[] = [];
    const qaBlocks = notes.split(/(?=^Q:)/m).filter(block => block.trim());

    for (const block of qaBlocks) {
      const qIndex = block.indexOf('Q:');
      const aIndex = block.indexOf('A:');
      
      if (qIndex !== -1 && aIndex !== -1 && aIndex > qIndex) {
        const question = block.substring(qIndex + 2, aIndex).trim();
        const answer = block.substring(aIndex + 2).trim();
        qaPairs.push({ question, answer });
      }
    }

    for (let i = 0; i < qaPairs.length; i++) {
      const pair = qaPairs[i];
      if (y > margin) {
        y += paraSpacing;
      }
      
      if (y + 30 > pageHeight - margin) { // Check for question space
          pdf.addPage();
          y = margin;
      }
      
      addText(`Question ${i + 1}: ${pair.question}`, 15, true);
      y += paraSpacing / 2;

      if (pair.answer) {
        if (y + 30 > pageHeight - margin) { // Check for answer space
          pdf.addPage();
          y = margin;
        }
        addText(`Answer ${i + 1}:`, 15, true);
        
        const answerParts = pair.answer.split(/(\$\$[\s\S]*?\$\$|\\\([\s\S]*?\\\))/g);

        for (const part of answerParts) {
            if (part.startsWith('$$') && part.endsWith('$$')) {
                const formula = part.slice(2, -2);
                addText(formula, 13, false, true);
            } else if (part.startsWith('\\(') && part.endsWith('\\)')) {
                const formula = part.slice(2, -2);
                addText(formula, 13, false, true);
            } else {
                const lines = part.split('\n');
                for (const line of lines) {
                    if (line.startsWith('### ')) {
                        y += paraSpacing / 2;
                        addText(line.substring(4), 15, true);
                        y += paraSpacing / 2;
                    } else if (line.trim()) {
                        addText(line, 13, false);
                    }
                }
            }
        }
      }
    }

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
              <div className="prose prose-lg max-w-none text-foreground font-body">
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
