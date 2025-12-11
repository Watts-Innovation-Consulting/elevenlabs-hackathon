'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/logo';
import {
  AlertCircle,
  Calendar,
  Clock,
  Heart,
  MessageSquare,
  Phone,
  ShieldCheck,
  MapPin,
  Mail,
} from 'lucide-react';
import Link from 'next/link';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'elevenlabs-convai': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & { 'agent-id': string },
        HTMLElement
      >;
    }
  }
}

export default function Home() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
    script.async = true;
    script.type = 'text/javascript';
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const handleCallClick = () => {
    const widget = document.querySelector('elevenlabs-convai') as any;
    if (widget) {
      if (widget.startConversation) {
        widget.startConversation();
      } else {
        setTimeout(() => {
          const retryWidget = document.querySelector('elevenlabs-convai') as any;
          if (retryWidget && retryWidget.startConversation) {
            retryWidget.startConversation();
          }
        }, 500);
      }
    }
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <Logo size="sm" />
          <nav className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="#services">Services</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="#when-to-call">When to Call</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="#contact">Contact</Link>
            </Button>
            <Button asChild>
              <Link href="/triage">Start Triage</Link>
            </Button>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background py-20">
        <div className="container px-4">
          <div className="mx-auto max-w-4xl text-center">
            <Logo className="mx-auto mb-8" size="lg" showText={false} />
            <h1 className="mb-4 text-5xl font-bold tracking-tight sm:text-6xl">
              John Wick VetLine
            </h1>
            <p className="mb-2 text-2xl text-accent italic">
              Calm care when you need it most
            </p>
            <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground">
              After-hours veterinary care for your beloved pets. When your regular vet is closed,
              we're here to help you figure out what to do next.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-2xl mx-auto">
              <Button size="lg" asChild className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
                <Link href="/triage">
                  <MessageSquare className="mr-2 h-5 w-5" />
                  Start Free Triage
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleCallClick}
                className="w-full sm:w-auto text-lg px-8 py-6 h-auto font-semibold border-2 hover:bg-accent/10 active:scale-95 transition-transform"
              >
                <Phone className="mr-3 h-6 w-6" />
                Talk to Us Now
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="py-20">
        <div className="container px-4">
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-4xl font-bold">How We Help</h2>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                Three simple steps to get the care your pet needs
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              <Card className="border-primary/20">
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <MessageSquare className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>1. Quick Triage</CardTitle>
                  <CardDescription>
                    Answer a few simple questions about your pet's symptoms. Our smart system
                    helps determine urgency.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-secondary/20">
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary/10">
                    <ShieldCheck className="h-6 w-6 text-secondary" />
                  </div>
                  <CardTitle>2. Get Guidance</CardTitle>
                  <CardDescription>
                    Receive clear recommendations on whether your pet needs immediate care,
                    can wait until morning, or requires emergency services.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-accent/20">
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                    <Calendar className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle>3. Book or Visit</CardTitle>
                  <CardDescription>
                    Book an appointment with us, or if it's truly urgent, get directions
                    to the nearest emergency clinic.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section id="when-to-call" className="bg-muted/30 py-20">
        <div className="container px-4">
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-4xl font-bold">When to Use Our Service</h2>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                We're here to help with after-hours concerns. Here's what we handle.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              <Card className="border-secondary">
                <CardHeader>
                  <div className="mb-4 flex items-start gap-3">
                    <AlertCircle className="h-8 w-8 flex-shrink-0 text-secondary" />
                    <div>
                      <CardTitle className="text-secondary">Urgent Concerns</CardTitle>
                      <CardDescription className="mt-2">
                        Issues that need attention but aren't life-threatening
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li className="flex gap-2">
                      <span className="text-secondary">•</span>
                      <span>Vomiting or diarrhea</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-secondary">•</span>
                      <span>Limping or mild pain</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-secondary">•</span>
                      <span>Minor cuts or scrapes</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-secondary">•</span>
                      <span>Unusual behavior changes</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-secondary">•</span>
                      <span>Ear or eye issues</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-primary">
                <CardHeader>
                  <div className="mb-4 flex items-start gap-3">
                    <Heart className="h-8 w-8 flex-shrink-0 text-primary" />
                    <div>
                      <CardTitle className="text-primary">We Help You Decide</CardTitle>
                      <CardDescription className="mt-2">
                        Not sure if it's serious? That's exactly why we're here.
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Our triage system asks the right questions to help determine if your pet needs:
                  </p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Immediate emergency care</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>An appointment with us tonight</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>To wait until morning for your regular vet</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary">•</span>
                      <span>Simple home care guidance</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Card className="mt-8 border-destructive bg-destructive/5">
              <CardHeader>
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-8 w-8 flex-shrink-0 text-destructive" />
                  <div>
                    <CardTitle className="text-destructive">
                      Life-Threatening Emergencies: Go Directly to ER
                    </CardTitle>
                    <CardDescription className="mt-2">
                      These situations require immediate emergency care. Don't wait.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="grid gap-2 text-sm md:grid-cols-2">
                  <li className="flex gap-2">
                    <span className="text-destructive">•</span>
                    <span>Difficulty breathing</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-destructive">•</span>
                    <span>Severe bleeding</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-destructive">•</span>
                    <span>Unconscious or unresponsive</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-destructive">•</span>
                    <span>Seizures</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-destructive">•</span>
                    <span>Suspected poisoning</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-destructive">•</span>
                    <span>Bloated abdomen (especially large dogs)</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section id="contact" className="py-20">
        <div className="container px-4">
          <div className="mx-auto max-w-4xl">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-4xl font-bold">Get in Touch</h2>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                We're here when your regular vet isn't
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 flex-shrink-0 text-primary" />
                    <div>
                      <p className="font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground">555-VET-HELP</p>
                      <p className="text-sm text-muted-foreground">Emergency: 555-911-PETS</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 flex-shrink-0 text-primary" />
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">care@johnwickvetline.com</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 flex-shrink-0 text-primary" />
                    <div>
                      <p className="font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">123 Emergency Lane</p>
                      <p className="text-sm text-muted-foreground">Your City, ST 12345</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Hours</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 flex-shrink-0 text-primary" />
                    <div>
                      <p className="font-medium">Weekdays</p>
                      <p className="text-sm text-muted-foreground">6:00 PM - 8:00 AM</p>
                      <p className="text-xs text-muted-foreground">When your regular vet is closed</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 flex-shrink-0 text-primary" />
                    <div>
                      <p className="font-medium">Weekends</p>
                      <p className="text-sm text-muted-foreground">24 hours</p>
                      <p className="text-xs text-muted-foreground">All day Saturday and Sunday</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 flex-shrink-0 text-primary" />
                    <div>
                      <p className="font-medium">Holidays</p>
                      <p className="text-sm text-muted-foreground">24 hours</p>
                      <p className="text-xs text-muted-foreground">We're here when others aren't</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t bg-muted/30 py-8">
        <div className="container px-4">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <Logo size="sm" showText={false} />
            <p className="text-sm text-muted-foreground">
              © 2024 John Wick VetLine. All rights reserved.
            </p>
            <div className="flex gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin">Admin</Link>
              </Button>
            </div>
          </div>
        </div>
      </footer>

      <elevenlabs-convai agent-id="agent_1601kc677myrfg2r4czd30nkctzs"></elevenlabs-convai>
    </div>
  );
}