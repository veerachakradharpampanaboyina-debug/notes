
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { LoaderCircle, Sparkles, Printer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import katex from 'katex';
import { PDFDocument } from 'pdf-lib';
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
    const formulaPlaceholders: { [key: string]: string } = {};
    let formulaIndex = 0;

    // Isolate formulas and replace with placeholders
    let answerWithPlaceholders = answer.replace(/\$\$([\s\S]*?)\$\$/g, (match, formula) => {
      try {
        const placeholder = `__KATEX_BLOCK_${formulaIndex++}__`;
        formulaPlaceholders[placeholder] = katex.renderToString(formula, { displayMode: true, throwOnError: false });
        return placeholder;
      } catch (e) {
        console.error('KaTeX rendering error (block):', e);
        return match;
      }
    });

    answerWithPlaceholders = answerWithPlaceholders.replace(/\\\(([\s\S]*?)\\\)/g, (match, formula) => {
      try {
        const placeholder = `__KATEX_INLINE_${formulaIndex++}__`;
        formulaPlaceholders[placeholder] = katex.renderToString(formula, { displayMode: false, throwOnError: false });
        return placeholder;
      } catch (e) {
        console.error('KaTeX rendering error (inline):', e);
        return match;
      }
    });
    
    // Replace newlines with <br> in the text that is NOT a formula
    let processedAnswer = answerWithPlaceholders.replace(/\n/g, '<br />');
    
    // Re-insert the rendered formulas
    for (const placeholder in formulaPlaceholders) {
        processedAnswer = processedAnswer.replace(placeholder, formulaPlaceholders[placeholder]);
    }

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
  const [isClient, setIsClient] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleDownload = async () => {
    const element = printRef.current;
    if (!element) return;
  
    const canvas = await html2canvas(element, {
      scale: 2,
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
      scrollY: -window.scrollY,
      useCORS: true,
      allowTaint: true,
    });
  
    const imgData = canvas.toDataURL('image/png');
    const pdfDoc = await PDFDocument.create();
    const pngImage = await pdfDoc.embedPng(imgData);
  
    const a4_width_pt = 595.28;
    const a4_height_pt = 841.89;
  
    const canvasAspectRatio = canvas.width / canvas.height;
    const pageAspectRatio = a4_width_pt / a4_height_pt;
  
    let pdfImageWidth = a4_width_pt;
    let pdfImageHeight = a4_width_pt / canvasAspectRatio;
  
    if (canvasAspectRatio < pageAspectRatio) {
        pdfImageHeight = a4_height_pt;
        pdfImageWidth = a4_height_pt * canvasAspectRatio;
    }
  
    const totalPdfHeight = pdfImageHeight;
    let yOffset = 0;
  
    while(yOffset < totalPdfHeight) {
        const page = pdfDoc.addPage([a4_width_pt, a4_height_pt]);
        const remainingHeight = totalPdfHeight - yOffset;
        const pageContentHeight = Math.min(a4_height_pt, remainingHeight);
        
        page.drawImage(pngImage, {
            x: (a4_width_pt - pdfImageWidth) / 2,
            y: a4_height_pt - pageContentHeight,
            width: pdfImageWidth,
            height: totalPdfHeight, 
            clip: {
                x: 0,
                y: yOffset,
                width: canvas.width,
                height: pageContentHeight / (totalPdfHeight / canvas.height)
            }
        });
        yOffset += pageContentHeight;
    }
  
    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'notes.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
      <Card className="h-full w-full min-h-[calc(100vh-2rem)] shadow-lg border-2 border-primary/20 print-container">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <LoaderCircle className="w-16 h-16 animate-spin text-primary mb-4" />
            <h2 className="text-2xl font-headline text-primary-foreground">Generating Notes...</h2>
            <p className="text-muted-foreground mt-2">The AI is working its magic. Please wait a moment.</p>
          </div>
        ) : noteData && noteData.notes ? (
          <>
            <CardHeader className="flex flex-row items-center justify-between print-hide">
              <CardTitle className="font-headline text-3xl text-primary-foreground/80">Your Generated Notes</CardTitle>
              {isClient && (
                 <Button onClick={handleDownload}>
                    <Printer className="mr-2 h-4 w-4" />
                    Download PDF
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <div id="notes-content-wrapper">
                <div ref={printRef} id="notes-content" className="prose prose-lg max-w-none text-foreground font-body bg-card p-4">
                  {renderContent(noteData.notes)}
                </div>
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
