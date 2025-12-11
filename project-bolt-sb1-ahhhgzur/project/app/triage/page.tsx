'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Logo } from '@/components/logo';
import { supabase } from '@/lib/supabase';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle, Heart, Phone } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type TriageStep = 'info' | 'symptoms' | 'severity' | 'details' | 'result';
type UrgencyLevel = 'emergency' | 'urgent' | 'routine';

interface TriageData {
  petName: string;
  petType: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  primarySymptom: string;
  symptomDuration: string;
  breathing: string;
  consciousness: string;
  bleeding: string;
  pain: string;
  eating: string;
  additionalNotes: string;
}

export default function TriagePage() {
  const router = useRouter();
  const [step, setStep] = useState<TriageStep>('info');
  const [urgency, setUrgency] = useState<UrgencyLevel>('routine');
  const [chatId, setChatId] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const [data, setData] = useState<TriageData>({
    petName: '',
    petType: '',
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    primarySymptom: '',
    symptomDuration: '',
    breathing: 'normal',
    consciousness: 'alert',
    bleeding: 'none',
    pain: 'none',
    eating: 'normal',
    additionalNotes: '',
  });

  const updateData = (field: keyof TriageData, value: string) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const calculateUrgency = (): UrgencyLevel => {
    if (
      data.breathing === 'difficulty' ||
      data.consciousness === 'unresponsive' ||
      data.consciousness === 'seizures' ||
      data.bleeding === 'severe'
    ) {
      return 'emergency';
    }

    if (
      data.breathing === 'rapid' ||
      data.bleeding === 'moderate' ||
      data.pain === 'severe' ||
      data.consciousness === 'lethargic' ||
      data.eating === 'none' ||
      (data.eating === 'decreased' && data.symptomDuration === '24-48')
    ) {
      return 'urgent';
    }

    return 'routine';
  };

  const handleNext = async () => {
    if (step === 'info') {
      setStep('symptoms');
    } else if (step === 'symptoms') {
      setStep('severity');
    } else if (step === 'severity') {
      setStep('details');
    } else if (step === 'details') {
      setLoading(true);
      const calculatedUrgency = calculateUrgency();
      setUrgency(calculatedUrgency);

      const recommendation = getRecommendation(calculatedUrgency);

      try {
        const { data: insertedData, error } = await supabase
          .from('triage_chats')
          .insert({
            pet_name: data.petName,
            pet_type: data.petType,
            owner_name: data.ownerName,
            owner_phone: data.ownerPhone,
            owner_email: data.ownerEmail,
            symptoms: {
              primarySymptom: data.primarySymptom,
              symptomDuration: data.symptomDuration,
              breathing: data.breathing,
              consciousness: data.consciousness,
              bleeding: data.bleeding,
              pain: data.pain,
              eating: data.eating,
              additionalNotes: data.additionalNotes,
            },
            urgency_level: calculatedUrgency,
            recommendation: recommendation,
            status: 'completed',
          })
          .select()
          .maybeSingle();

        if (error) throw error;

        if (insertedData) {
          setChatId(insertedData.id);
        }

        setStep('result');
      } catch (error) {
        console.error('Error saving triage:', error);
        alert('There was an error saving your triage. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (step === 'symptoms') setStep('info');
    else if (step === 'severity') setStep('symptoms');
    else if (step === 'details') setStep('severity');
  };

  const getRecommendation = (urgency: UrgencyLevel): string => {
    if (urgency === 'emergency') {
      return 'Seek immediate emergency care. Go to the nearest emergency veterinary clinic right now.';
    } else if (urgency === 'urgent') {
      return 'Your pet should be seen soon. Book an appointment with us tonight or contact us immediately.';
    } else {
      return 'Your pet can likely wait until morning. Monitor their condition and contact your regular vet when they open.';
    }
  };

  const canProceed = () => {
    if (step === 'info') {
      return (
        data.petName && data.petType && data.ownerName && data.ownerPhone
      );
    }
    if (step === 'symptoms') {
      return data.primarySymptom && data.symptomDuration;
    }
    return true;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center px-4">
          <Link href="/">
            <Logo size="sm" />
          </Link>
        </div>
      </header>

      <main className="container px-4 py-8">
        <div className="mx-auto max-w-2xl">
          {step !== 'result' && (
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">Pet Triage</h1>
                <span className="text-sm text-muted-foreground">
                  Step {step === 'info' ? '1' : step === 'symptoms' ? '2' : step === 'severity' ? '3' : '4'} of 4
                </span>
              </div>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{
                    width: `${
                      step === 'info' ? 25 : step === 'symptoms' ? 50 : step === 'severity' ? 75 : 100
                    }%`,
                  }}
                />
              </div>
            </div>
          )}

          {step === 'info' && (
            <Card>
              <CardHeader>
                <CardTitle>Tell us about your pet</CardTitle>
                <CardDescription>
                  Let's start with some basic information so we can help you best
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="petName">Pet's Name</Label>
                  <Input
                    id="petName"
                    value={data.petName}
                    onChange={(e) => updateData('petName', e.target.value)}
                    placeholder="e.g., Max"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="petType">What type of animal?</Label>
                  <RadioGroup value={data.petType} onValueChange={(v) => updateData('petType', v)}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="dog" id="dog" />
                      <Label htmlFor="dog" className="font-normal">
                        Dog
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="cat" id="cat" />
                      <Label htmlFor="cat" className="font-normal">
                        Cat
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="other" id="other" />
                      <Label htmlFor="other" className="font-normal">
                        Other
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ownerName">Your Name</Label>
                  <Input
                    id="ownerName"
                    value={data.ownerName}
                    onChange={(e) => updateData('ownerName', e.target.value)}
                    placeholder="Your full name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ownerPhone">Phone Number</Label>
                  <Input
                    id="ownerPhone"
                    type="tel"
                    value={data.ownerPhone}
                    onChange={(e) => updateData('ownerPhone', e.target.value)}
                    placeholder="(555) 555-5555"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ownerEmail">Email (optional)</Label>
                  <Input
                    id="ownerEmail"
                    type="email"
                    value={data.ownerEmail}
                    onChange={(e) => updateData('ownerEmail', e.target.value)}
                    placeholder="your@email.com"
                  />
                </div>

                <Button
                  className="w-full"
                  onClick={handleNext}
                  disabled={!canProceed()}
                >
                  Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          )}

          {step === 'symptoms' && (
            <Card>
              <CardHeader>
                <CardTitle>What's concerning you?</CardTitle>
                <CardDescription>Tell us what symptoms you're noticing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="primarySymptom">Main symptom or concern</Label>
                  <Textarea
                    id="primarySymptom"
                    value={data.primarySymptom}
                    onChange={(e) => updateData('primarySymptom', e.target.value)}
                    placeholder="Describe what you're seeing..."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label>How long has this been happening?</Label>
                  <RadioGroup
                    value={data.symptomDuration}
                    onValueChange={(v) => updateData('symptomDuration', v)}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="less-than-6" id="less-than-6" />
                      <Label htmlFor="less-than-6" className="font-normal">
                        Less than 6 hours
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="6-24" id="6-24" />
                      <Label htmlFor="6-24" className="font-normal">
                        6-24 hours
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="24-48" id="24-48" />
                      <Label htmlFor="24-48" className="font-normal">
                        1-2 days
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="more-than-48" id="more-than-48" />
                      <Label htmlFor="more-than-48" className="font-normal">
                        More than 2 days
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleBack} className="flex-1">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button onClick={handleNext} disabled={!canProceed()} className="flex-1">
                    Continue
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 'severity' && (
            <Card>
              <CardHeader>
                <CardTitle>Critical signs check</CardTitle>
                <CardDescription>
                  These questions help us understand the severity
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Is your pet breathing normally?</Label>
                  <RadioGroup value={data.breathing} onValueChange={(v) => updateData('breathing', v)}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="normal" id="breathing-normal" />
                      <Label htmlFor="breathing-normal" className="font-normal">
                        Yes, breathing normally
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="rapid" id="breathing-rapid" />
                      <Label htmlFor="breathing-rapid" className="font-normal">
                        Rapid or panting heavily
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="difficulty" id="breathing-difficulty" />
                      <Label htmlFor="breathing-difficulty" className="font-normal">
                        Difficulty breathing or gasping
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label>How is your pet's consciousness/alertness?</Label>
                  <RadioGroup
                    value={data.consciousness}
                    onValueChange={(v) => updateData('consciousness', v)}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="alert" id="consciousness-alert" />
                      <Label htmlFor="consciousness-alert" className="font-normal">
                        Alert and responsive
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="lethargic" id="consciousness-lethargic" />
                      <Label htmlFor="consciousness-lethargic" className="font-normal">
                        Lethargic or unusually tired
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="disoriented" id="consciousness-disoriented" />
                      <Label htmlFor="consciousness-disoriented" className="font-normal">
                        Disoriented or confused
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="unresponsive" id="consciousness-unresponsive" />
                      <Label htmlFor="consciousness-unresponsive" className="font-normal">
                        Unresponsive or unconscious
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="seizures" id="consciousness-seizures" />
                      <Label htmlFor="consciousness-seizures" className="font-normal">
                        Having seizures
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label>Any bleeding?</Label>
                  <RadioGroup value={data.bleeding} onValueChange={(v) => updateData('bleeding', v)}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="none" id="bleeding-none" />
                      <Label htmlFor="bleeding-none" className="font-normal">
                        No bleeding
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="minor" id="bleeding-minor" />
                      <Label htmlFor="bleeding-minor" className="font-normal">
                        Minor bleeding (small cut)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="moderate" id="bleeding-moderate" />
                      <Label htmlFor="bleeding-moderate" className="font-normal">
                        Moderate bleeding
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="severe" id="bleeding-severe" />
                      <Label htmlFor="bleeding-severe" className="font-normal">
                        Severe bleeding that won't stop
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleBack} className="flex-1">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button onClick={handleNext} className="flex-1">
                    Continue
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 'details' && (
            <Card>
              <CardHeader>
                <CardTitle>Additional details</CardTitle>
                <CardDescription>Just a few more questions to complete the assessment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Pain level</Label>
                  <RadioGroup value={data.pain} onValueChange={(v) => updateData('pain', v)}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="none" id="pain-none" />
                      <Label htmlFor="pain-none" className="font-normal">
                        No visible pain
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="mild" id="pain-mild" />
                      <Label htmlFor="pain-mild" className="font-normal">
                        Mild discomfort
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="moderate" id="pain-moderate" />
                      <Label htmlFor="pain-moderate" className="font-normal">
                        Moderate pain (whimpering, limping)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="severe" id="pain-severe" />
                      <Label htmlFor="pain-severe" className="font-normal">
                        Severe pain (crying, can't move)
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label>Is your pet eating and drinking?</Label>
                  <RadioGroup value={data.eating} onValueChange={(v) => updateData('eating', v)}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="normal" id="eating-normal" />
                      <Label htmlFor="eating-normal" className="font-normal">
                        Yes, normally
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="decreased" id="eating-decreased" />
                      <Label htmlFor="eating-decreased" className="font-normal">
                        Less than usual
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="none" id="eating-none" />
                      <Label htmlFor="eating-none" className="font-normal">
                        Not eating or drinking
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="additionalNotes">Anything else we should know?</Label>
                  <Textarea
                    id="additionalNotes"
                    value={data.additionalNotes}
                    onChange={(e) => updateData('additionalNotes', e.target.value)}
                    placeholder="Any other details that might be helpful..."
                    rows={4}
                  />
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleBack} className="flex-1">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button onClick={handleNext} disabled={loading} className="flex-1">
                    {loading ? 'Analyzing...' : 'Get Recommendation'}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 'result' && (
            <div className="space-y-6">
              <Card
                className={
                  urgency === 'emergency'
                    ? 'border-destructive bg-destructive/5'
                    : urgency === 'urgent'
                    ? 'border-secondary bg-secondary/5'
                    : 'border-primary bg-primary/5'
                }
              >
                <CardHeader>
                  <div className="flex items-start gap-3">
                    {urgency === 'emergency' ? (
                      <AlertCircle className="h-10 w-10 flex-shrink-0 text-destructive" />
                    ) : urgency === 'urgent' ? (
                      <AlertCircle className="h-10 w-10 flex-shrink-0 text-secondary" />
                    ) : (
                      <CheckCircle className="h-10 w-10 flex-shrink-0 text-primary" />
                    )}
                    <div>
                      <CardTitle
                        className={
                          urgency === 'emergency'
                            ? 'text-destructive'
                            : urgency === 'urgent'
                            ? 'text-secondary'
                            : 'text-primary'
                        }
                      >
                        {urgency === 'emergency'
                          ? 'Immediate Emergency Care Needed'
                          : urgency === 'urgent'
                          ? 'Urgent Care Recommended'
                          : 'Monitor and Wait'}
                      </CardTitle>
                      <CardDescription className="mt-2 text-base">
                        {getRecommendation(urgency)}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {urgency === 'emergency' && (
                <Card className="border-destructive">
                  <CardHeader>
                    <CardTitle className="text-destructive">Take Action Now</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm">
                      Based on the symptoms you described, {data.petName} needs immediate
                      emergency care. Please go to the nearest emergency veterinary clinic right
                      away.
                    </p>
                    <Button size="lg" variant="destructive" className="w-full" asChild>
                      <a href="tel:555-911-PETS">
                        <Phone className="mr-2 h-5 w-5" />
                        Call Emergency Line: 555-911-PETS
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              )}

              {urgency === 'urgent' && (
                <Card className="border-secondary">
                  <CardHeader>
                    <CardTitle className="text-secondary">Book an Appointment</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm">
                      {data.petName} should be seen soon. We recommend booking an appointment with
                      us tonight or calling to discuss the situation.
                    </p>
                    <div className="flex gap-2">
                      <Button size="lg" className="flex-1" asChild>
                        <Link href={`/book?triageId=${chatId}`}>Book Appointment</Link>
                      </Button>
                      <Button size="lg" variant="outline" className="flex-1" asChild>
                        <a href="tel:555-VET-HELP">
                          <Phone className="mr-2 h-4 w-4" />
                          Call Us
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {urgency === 'routine' && (
                <Card className="border-primary">
                  <CardHeader>
                    <CardTitle className="text-primary">Next Steps</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm">
                      Based on your answers, {data.petName} appears stable for now. Continue to
                      monitor their condition closely and contact your regular veterinarian in the
                      morning.
                    </p>
                    <div className="space-y-2 rounded-lg bg-muted/50 p-4">
                      <p className="text-sm font-medium">Watch for these warning signs:</p>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        <li>• Difficulty breathing</li>
                        <li>• Condition gets worse</li>
                        <li>• New symptoms appear</li>
                        <li>• Not eating or drinking for 24 hours</li>
                      </ul>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      If anything changes or you're still concerned, don't hesitate to call us or
                      book an appointment.
                    </p>
                    <div className="flex gap-2">
                      <Button size="lg" variant="outline" className="flex-1" asChild>
                        <Link href={`/book?triageId=${chatId}`}>Book Appointment Anyway</Link>
                      </Button>
                      <Button size="lg" variant="outline" className="flex-1" asChild>
                        <a href="tel:555-VET-HELP">
                          <Phone className="mr-2 h-4 w-4" />
                          Call If Needed
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Heart className="h-5 w-5 flex-shrink-0 text-primary" />
                    <div>
                      <p className="text-sm font-medium">Your triage has been saved</p>
                      <p className="text-xs text-muted-foreground">
                        We've recorded your responses. If you book an appointment, the vet will
                        have this information ready.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button variant="outline" className="w-full" asChild>
                <Link href="/">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Return to Home
                </Link>
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}