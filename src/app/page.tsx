import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Github, Linkedin, BrainCircuit, NotebookText, ImageIcon } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <Link href="/" className="flex items-center space-x-2">
            <BrainCircuit className="h-6 w-6 text-primary" />
            <span className="font-bold">A.Uma Maheswari Notes AI</span>
          </Link>
          <div className="flex flex-1 items-center justify-end space-x-4">
            <nav className="flex items-center space-x-2">
              <Button asChild>
                <Link href="/app">Launch App</Link>
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-12 md:py-24 lg:py-32 xl:py-48">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    Generate Insightful Notes with AI
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Our application leverages the power of generative AI to help you create well-structured and comprehensive notes from either a simple question or an uploaded image.
                  </p>
                </div>
                <Button asChild size="lg">
                  <Link href="/app">Get Started</Link>
                </Button>
              </div>
              <Image
                src="https://picsum.photos/600/400"
                width="600"
                height="400"
                alt="Hero"
                data-ai-hint="technology abstract"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last"
              />
            </div>
          </div>
        </section>

        <section id="features" className="py-12 md:py-24 lg:py-32 bg-muted">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Features</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Powerful features to streamline your note-taking process.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-2 mt-12">
              <div className="grid gap-1">
                <div className="flex items-center gap-2">
                  <NotebookText className="h-6 w-6 text-primary" />
                  <h3 className="text-lg font-bold">Notes from Questions</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Ask any question and get detailed, AI-generated notes that provide a comprehensive answer.
                </p>
              </div>
              <div className="grid gap-1">
                 <div className="flex items-center gap-2">
                  <ImageIcon className="h-6 w-6 text-primary" />
                  <h3 className="text-lg font-bold">Notes from Images</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Upload an image of a document, whiteboard, or slide, and let the AI summarize its content into concise notes.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="developer" className="py-12 md:py-24 lg:py-32">
          <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight">
                Meet the Developer
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                This application was built by A.Uma Maheswari.
              </p>
            </div>
            <div className="flex justify-center">
                <Card className="w-full max-w-sm">
                    <CardHeader className="flex flex-col items-center">
                        <Avatar className="w-24 h-24 mb-4">
                            <AvatarImage src="https://picsum.photos/100" data-ai-hint="female developer" />
                            <AvatarFallback>UM</AvatarFallback>
                        </Avatar>
                        <CardTitle>A.Uma Maheswari</CardTitle>
                        <p className="text-muted-foreground">Full Stack Developer</p>
                        <div className="flex gap-2 mt-2">
                            <Badge variant="secondary">React</Badge>
                            <Badge variant="secondary">Next.js</Badge>
                            <Badge variant="secondary">GenAI</Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="text-center">
                        <p className="text-sm text-muted-foreground px-4">Passionate about building modern web applications and exploring the potential of Artificial Intelligence.</p>
                        <div className="flex justify-center space-x-4 mt-4">
                            <Link href="#" aria-label="Github"><Github className="h-6 w-6" /></Link>
                            <Link href="#" aria-label="LinkedIn"><Linkedin className="h-6 w-6" /></Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
          </div>
        </section>
      </main>

       <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 A.Uma Maheswari. All rights reserved.</p>
      </footer>
    </div>
  );
}
