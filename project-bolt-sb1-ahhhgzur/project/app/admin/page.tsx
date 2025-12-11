'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Logo } from '@/components/logo';
import { supabase } from '@/lib/supabase';
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  MessageSquare,
  Phone,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';

interface TriageChat {
  id: string;
  pet_name: string;
  pet_type: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  symptoms: any;
  urgency_level: string;
  recommendation: string;
  status: string;
  created_at: string;
}

interface Appointment {
  id: string;
  triage_chat_id: string | null;
  pet_name: string;
  pet_type: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  appointment_time: string;
  reason: string;
  notes: string;
  status: string;
  created_at: string;
}

export default function AdminPage() {
  const [triageChats, setTriageChats] = useState<TriageChat[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();

    const triageSubscription = supabase
      .channel('triage_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'triage_chats' },
        () => {
          loadData();
        }
      )
      .subscribe();

    const appointmentsSubscription = supabase
      .channel('appointments_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'appointments' },
        () => {
          loadData();
        }
      )
      .subscribe();

    return () => {
      triageSubscription.unsubscribe();
      appointmentsSubscription.unsubscribe();
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [triageResult, appointmentsResult] = await Promise.all([
        supabase
          .from('triage_chats')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('appointments')
          .select('*')
          .order('appointment_time', { ascending: true }),
      ]);

      if (triageResult.data) setTriageChats(triageResult.data);
      if (appointmentsResult.data) setAppointments(appointmentsResult.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      await loadData();
    } catch (error) {
      console.error('Error updating appointment:', error);
      alert('Failed to update appointment status');
    }
  };

  const getUrgencyBadge = (urgency: string) => {
    if (urgency === 'emergency') {
      return <Badge variant="destructive">Emergency</Badge>;
    } else if (urgency === 'urgent') {
      return (
        <Badge className="bg-secondary text-secondary-foreground hover:bg-secondary/80">
          Urgent
        </Badge>
      );
    } else {
      return <Badge variant="outline">Routine</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: any }> = {
      pending: { label: 'Pending', variant: 'outline' },
      confirmed: { label: 'Confirmed', variant: 'default' },
      in_progress: { label: 'In Progress', variant: 'default' },
      completed: { label: 'Completed', variant: 'secondary' },
      cancelled: { label: 'Cancelled', variant: 'destructive' },
    };

    const statusInfo = statusMap[status] || statusMap.pending;
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStats = () => {
    const totalTriage = triageChats.length;
    const emergencies = triageChats.filter((t) => t.urgency_level === 'emergency').length;
    const urgent = triageChats.filter((t) => t.urgency_level === 'urgent').length;
    const pendingAppointments = appointments.filter((a) => a.status === 'pending').length;
    const todayAppointments = appointments.filter((a) => {
      const appointmentDate = new Date(a.appointment_time).toDateString();
      const today = new Date().toDateString();
      return appointmentDate === today;
    }).length;

    return { totalTriage, emergencies, urgent, pendingAppointments, todayAppointments };
  };

  const stats = getStats();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </header>

      <main className="container px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage triage chats and appointments</p>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Triage</CardDescription>
              <CardTitle className="text-3xl">{stats.totalTriage}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Emergencies</CardDescription>
              <CardTitle className="text-3xl text-destructive">{stats.emergencies}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Urgent</CardDescription>
              <CardTitle className="text-3xl text-secondary">{stats.urgent}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Today's Appointments</CardDescription>
              <CardTitle className="text-3xl text-primary">{stats.todayAppointments}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Pending</CardDescription>
              <CardTitle className="text-3xl text-accent">{stats.pendingAppointments}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Tabs defaultValue="appointments" className="space-y-4">
          <TabsList>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="triage">Triage Chats</TabsTrigger>
          </TabsList>

          <TabsContent value="appointments" className="space-y-4">
            {appointments.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground">
                    <Calendar className="mx-auto mb-2 h-12 w-12 opacity-50" />
                    <p>No appointments scheduled yet</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              appointments.map((appointment) => (
                <Card key={appointment.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2">
                          {appointment.pet_name}
                          <Badge variant="outline" className="font-normal">
                            {appointment.pet_type}
                          </Badge>
                        </CardTitle>
                        <CardDescription>Owner: {appointment.owner_name}</CardDescription>
                      </div>
                      {getStatusBadge(appointment.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            {formatDate(appointment.appointment_time)}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span>{appointment.owner_phone}</span>
                        </div>
                        {appointment.owner_email && (
                          <div className="mt-1 text-sm text-muted-foreground">
                            {appointment.owner_email}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">Reason:</p>
                        <p className="text-sm text-muted-foreground">{appointment.reason}</p>
                        {appointment.notes && (
                          <>
                            <p className="mt-2 text-sm font-medium">Notes:</p>
                            <p className="text-sm text-muted-foreground">{appointment.notes}</p>
                          </>
                        )}
                      </div>
                    </div>

                    {appointment.triage_chat_id && (
                      <div className="rounded-lg bg-muted/50 p-3">
                        <div className="flex items-center gap-2 text-sm">
                          <MessageSquare className="h-4 w-4 text-primary" />
                          <span className="font-medium">Created from triage chat</span>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Select
                        value={appointment.status}
                        onValueChange={(value) => updateAppointmentStatus(appointment.id, value)}
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Update status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="outline" asChild>
                        <a href={`tel:${appointment.owner_phone}`}>
                          <Phone className="mr-2 h-4 w-4" />
                          Call
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="triage" className="space-y-4">
            {triageChats.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground">
                    <MessageSquare className="mx-auto mb-2 h-12 w-12 opacity-50" />
                    <p>No triage chats yet</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              triageChats.map((chat) => (
                <Card key={chat.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2">
                          {chat.pet_name}
                          <Badge variant="outline" className="font-normal">
                            {chat.pet_type}
                          </Badge>
                        </CardTitle>
                        <CardDescription>Owner: {chat.owner_name}</CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        {getUrgencyBadge(chat.urgency_level)}
                        {chat.status === 'converted_to_appointment' && (
                          <Badge variant="secondary">
                            <CheckCircle className="mr-1 h-3 w-3" />
                            Converted
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>{formatDate(chat.created_at)}</span>
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span>{chat.owner_phone}</span>
                        </div>
                        {chat.owner_email && (
                          <div className="mt-1 text-sm text-muted-foreground">
                            {chat.owner_email}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">Recommendation:</p>
                        <p className="text-sm text-muted-foreground">{chat.recommendation}</p>
                      </div>
                    </div>

                    {chat.symptoms && (
                      <div className="rounded-lg bg-muted/50 p-3">
                        <p className="mb-2 text-sm font-medium">Symptoms:</p>
                        <div className="space-y-1 text-sm text-muted-foreground">
                          {chat.symptoms.primarySymptom && (
                            <p>
                              <span className="font-medium">Primary:</span>{' '}
                              {chat.symptoms.primarySymptom}
                            </p>
                          )}
                          {chat.symptoms.breathing && chat.symptoms.breathing !== 'normal' && (
                            <p>
                              <span className="font-medium">Breathing:</span>{' '}
                              {chat.symptoms.breathing}
                            </p>
                          )}
                          {chat.symptoms.consciousness &&
                            chat.symptoms.consciousness !== 'alert' && (
                              <p>
                                <span className="font-medium">Consciousness:</span>{' '}
                                {chat.symptoms.consciousness}
                              </p>
                            )}
                          {chat.symptoms.bleeding && chat.symptoms.bleeding !== 'none' && (
                            <p>
                              <span className="font-medium">Bleeding:</span> {chat.symptoms.bleeding}
                            </p>
                          )}
                          {chat.symptoms.pain && chat.symptoms.pain !== 'none' && (
                            <p>
                              <span className="font-medium">Pain:</span> {chat.symptoms.pain}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <Button variant="outline" asChild>
                      <a href={`tel:${chat.owner_phone}`}>
                        <Phone className="mr-2 h-4 w-4" />
                        Call Owner
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}