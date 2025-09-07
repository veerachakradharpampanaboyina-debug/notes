'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Download, LoaderCircle, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import katex from 'katex';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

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
    if (!notes) return;

    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    let page = pdfDoc.addPage();
    const { width, height } = page.getSize();
    const margin = 50;
    let y = height - margin;

    const qaPairs: { question: string, answer: string }[] = [];
    const qaBlocks = notes.split(/(?=^Q:)/m).filter(block => block.trim());

    for (const block of qaBlocks) {
        const qIndex = block.indexOf('Q:');
        const aIndex = block.indexOf('A:');
        if (qIndex !== -1 && aIndex !== -1 && aIndex > qIndex) {
            const question = `Question: ${block.substring(qIndex + 2, aIndex).trim()}`;
            const answer = `Answer: ${block.substring(aIndex + 2).trim()}`;
            qaPairs.push({ question, answer });
        }
    }
    
    const wrapText = (text: string, size: number, textFont: any, maxWidth: number) => {
        const words = text.split(' ');
        let lines: string[] = [];
        let currentLine = '';

        for(const word of words) {
            const currentWidth = textFont.widthOfTextAtSize(currentLine + ' ' + word, size);
            if(currentWidth < maxWidth) {
                currentLine += ' ' + word;
            } else {
                lines.push(currentLine.trim());
                currentLine = word;
            }
        }
        lines.push(currentLine.trim());
        return lines.map(l => l.trim()).filter(l => l);
    };


    for(const pair of qaPairs) {
        const questionLines = wrapText(pair.question, 15, boldFont, width - 2 * margin);
        
        for(const line of questionLines) {
            if (y < margin + 15) {
                page = pdfDoc.addPage();
                y = height - margin;
            }
            page.drawText(line, { x: margin, y, font: boldFont, size: 15, color: rgb(0,0,0) });
            y -= 18;
        }

        y -= 10; // Space between question and answer

        const answerParagraphs = pair.answer.split('\n');

        for(const para of answerParagraphs) {
            if(para.startsWith("###")) {
                const subheading = para.replace("###", "").trim();
                const subheadingLines = wrapText(subheading, 13, boldFont, width - 2 * margin);
                 for(const line of subheadingLines) {
                    if (y < margin + 13) {
                        page = pdfDoc.addPage();
                        y = height - margin;
                    }
                    page.drawText(line, { x: margin, y, font: boldFont, size: 13, color: rgb(0,0,0) });
                    y -= 16;
                }

            } else {
                 const cleanedPara = para.replace(/\$\$|\\\(/g, '').replace(/\\\)/g, '');
                 const answerLines = wrapText(cleanedPara, 13, font, width - 2 * margin);
                 for(const line of answerLines) {
                    if (y < margin + 13) {
                        page = pdfDoc.addPage();
                        y = height - margin;
                    }
                    page.drawText(line, { x: margin, y, font, size: 13, color: rgb(0,0,0) });
                    y -= 16;
                 }
            }
            y -= 6; // Space between paragraphs in answer
        }
         y -= 12; // Space between Q&A pairs
    }
    

    const pdfBytes = await pdfDoc.save();

    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'notes.pdf';
    link.click();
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
              Unlock knowledge instantly. Generate comprehensive notes from your questions or images. Get started by using the panel on the left.
            </p>
          </div>
        )}
      </Card>
  );
};

export default NoteDisplay;
