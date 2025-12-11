'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Logo } from '@/components/logo';
import { supabase } from '@/lib/supabase';
import { Calendar, CheckCircle, Clock } from 'lucide-react';
import Link from 'next/link';

export default function BookPage() {
  const searchParams = useSearchParams();
  const triageId = searchParams.get('triageId');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [appointmentId, setAppointmentId] = useState('');

  const [formData, setFormData] = useState({
    petName: '',
    petType: '',
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    preferredDate: '',
    preferredTime: '',
    reason: '',
    notes: '',
  });

  useEffect(() => {
    if (triageId) {
      loadTriageData();
    }
  }, [triageId]);

  const loadTriageData = async () => {
    try {
      const { data, error } = await supabase
        .from('triage_chats')
        .select('*')
        .eq('id', triageId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setFormData((prev) => ({
          ...prev,
          petName: data.pet_name,
          petType: data.pet_type,
          ownerName: data.owner_name,
          ownerPhone: data.owner_phone,
          ownerEmail: data.owner_email || '',
          reason: data.symptoms?.primarySymptom || '',
          notes: `Triage completed with urgency level: ${data.urgency_level}`,
        }));
      }
    } catch (error) {
      console.error('Error loading triage data:', error);
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const appointmentDateTime = new Date(
        `${formData.preferredDate}T${formData.preferredTime}`
      ).toISOString();

      const { data, error } = await supabase
        .from('appointments')
        .insert({
          triage_chat_id: triageId || null,
          pet_name: formData.petName,
          pet_type: formData.petType,
          owner_name: formData.ownerName,
          owner_phone: formData.ownerPhone,
          owner_email: formData.ownerEmail,
          appointment_time: appointmentDateTime,
          reason: formData.reason,
          notes: formData.notes,
          status: 'pending',
        })
        .select()
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setAppointmentId(data.id);
        setSuccess(true);

        if (triageId) {
          await supabase
            .from('triage_chats')
            .update({ status: 'converted_to_appointment' })
            .eq('id', triageId);
        }
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      alert('There was an error booking your appointment. Please try calling us instead.');
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = () => {
    return (
      formData.petName &&
      formData.petType &&
      formData.ownerName &&
      formData.ownerPhone &&
      formData.preferredDate &&
      formData.preferredTime &&
      formData.reason
    );
  };

  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 7);
    return maxDate.toISOString().split('T')[0];
  };

  if (success) {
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
            <Card className="border-primary bg-primary/5">
              <CardHeader>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-10 w-10 flex-shrink-0 text-primary" />
                  <div>
                    <CardTitle className="text-primary">Appointment Booked</CardTitle>
                    <CardDescription className="mt-2 text-base">
                      Your appointment has been successfully scheduled
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-background p-4">
                  <h3 className="mb-3 font-semibold">Appointment Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Pet:</span>
                      <span className="font-medium">{formData.petName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date:</span>
                      <span className="font-medium">
                        {new Date(formData.preferredDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Time:</span>
                      <span className="font-medium">{formData.preferredTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Contact:</span>
                      <span className="font-medium">{formData.ownerPhone}</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-muted/50 p-4">
                  <h3 className="mb-2 text-sm font-semibold">What happens next?</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• We'll call you shortly to confirm your appointment</li>
                    <li>• Please arrive 10 minutes early to complete any paperwork</li>
                    <li>• Bring your pet's medical records if available</li>
                    <li>• If you need to reschedule, please call us as soon as possible</li>
                  </ul>
                </div>

                <div className="pt-4">
                  <Button className="w-full" asChild>
                    <Link href="/">Return to Home</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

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
          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-bold">Book an Appointment</h1>
            <p className="text-muted-foreground">
              Schedule a visit with one of our veterinarians
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <Card>
              <CardHeader>
                <CardTitle>Appointment Details</CardTitle>
                <CardDescription>
                  Fill out the form below to schedule your visit
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold">Pet Information</h3>

                  <div className="space-y-2">
                    <Label htmlFor="petName">Pet's Name *</Label>
                    <Input
                      id="petName"
                      value={formData.petName}
                      onChange={(e) => updateFormData('petName', e.target.value)}
                      placeholder="e.g., Max"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>What type of animal? *</Label>
                    <RadioGroup
                      value={formData.petType}
                      onValueChange={(v) => updateFormData('petType', v)}
                      required
                    >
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
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-semibold">Your Information</h3>

                  <div className="space-y-2">
                    <Label htmlFor="ownerName">Your Name *</Label>
                    <Input
                      id="ownerName"
                      value={formData.ownerName}
                      onChange={(e) => updateFormData('ownerName', e.target.value)}
                      placeholder="Your full name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ownerPhone">Phone Number *</Label>
                    <Input
                      id="ownerPhone"
                      type="tel"
                      value={formData.ownerPhone}
                      onChange={(e) => updateFormData('ownerPhone', e.target.value)}
                      placeholder="(555) 555-5555"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ownerEmail">Email</Label>
                    <Input
                      id="ownerEmail"
                      type="email"
                      value={formData.ownerEmail}
                      onChange={(e) => updateFormData('ownerEmail', e.target.value)}
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-semibold">Preferred Date & Time</h3>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="preferredDate">Preferred Date *</Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="preferredDate"
                          type="date"
                          value={formData.preferredDate}
                          onChange={(e) => updateFormData('preferredDate', e.target.value)}
                          min={getTodayDate()}
                          max={getMaxDate()}
                          className="pl-9"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="preferredTime">Preferred Time *</Label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="preferredTime"
                          type="time"
                          value={formData.preferredTime}
                          onChange={(e) => updateFormData('preferredTime', e.target.value)}
                          className="pl-9"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    We'll contact you to confirm availability for your preferred time
                  </p>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-semibold">Reason for Visit</h3>

                  <div className="space-y-2">
                    <Label htmlFor="reason">What brings you in? *</Label>
                    <Textarea
                      id="reason"
                      value={formData.reason}
                      onChange={(e) => updateFormData('reason', e.target.value)}
                      placeholder="Describe the reason for your visit..."
                      rows={4}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Additional Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => updateFormData('notes', e.target.value)}
                      placeholder="Any other information we should know..."
                      rows={3}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={!canSubmit() || loading}>
                  {loading ? 'Booking...' : 'Book Appointment'}
                </Button>
              </CardContent>
            </Card>
          </form>
        </div>
      </main>
    </div>
  );
}