import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createEvent } from "@/lib/api";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Info, MapPin, Clock, ArrowLeft, Plus, Building, Users } from "lucide-react";

export function CreateEvent() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [event, setEvent] = useState({
    eventName: "",
    description: "",
    city: "",
    address: "",
    maxAllowedRegistrations: "",
    eventStartDate: "",
    eventEndDate: "",
  });
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const { eventName, description, city, address, maxAllowedRegistrations, eventStartDate, eventEndDate } = event;

    if (!eventName || !description || !city || !address || !maxAllowedRegistrations || !eventStartDate || !eventEndDate) {
      toast({ variant: "destructive", title: "Please fill in all fields" });
      return;
    }

    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (new Date(eventStartDate) < today) {
      toast({ variant: "destructive", title: "Start date cannot be in the past" });
      return;
    }
    if (new Date(eventEndDate) < new Date(eventStartDate)) {
      toast({ variant: "destructive", title: "End date must be after start date" });
      return;
    }

    setLoading(true);
    try {
      await createEvent({ ...event, sessionId: localStorage.getItem("sessionId"), registrationAllowed: true });
      toast({ title: "Event created successfully!" });
      navigate("/");
    } catch {
      toast({ variant: "destructive", title: "Failed to create event" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container py-8 max-w-3xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">Create New Event</h1>
          <p className="text-muted-foreground">Fill in the details below to publish your new event for volunteers.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Info className="h-5 w-5 text-primary" /> Event Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="space-y-2">
                <Label>Event Name</Label>
                <Input placeholder="e.g., Annual Charity Run" value={event.eventName} onChange={(e) => setEvent({ ...event, eventName: e.target.value })} required />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea placeholder="Describe the purpose, activities, and what volunteers should expect..." value={event.description} onChange={(e) => setEvent({ ...event, description: e.target.value })} rows={4} required />
              </div>

              <CardTitle className="flex items-center gap-2 pt-4"><MapPin className="h-5 w-5 text-primary" /> Logistics</CardTitle>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>City</Label>
                  <div className="relative">
                    <Building className="input-icon" />
                    <Input placeholder="San Francisco" value={event.city} onChange={(e) => setEvent({ ...event, city: e.target.value })} className="pl-10" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <div className="relative">
                    <MapPin className="input-icon" />
                    <Input placeholder="123 Main St, Suite 100" value={event.address} onChange={(e) => setEvent({ ...event, address: e.target.value })} className="pl-10" required />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Max Registrations</Label>
                <div className="relative max-w-xs">
                  <Users className="input-icon" />
                  <Input type="number" placeholder="100" value={event.maxAllowedRegistrations} onChange={(e) => setEvent({ ...event, maxAllowedRegistrations: e.target.value })} className="pl-10" required />
                </div>
              </div>

              <CardTitle className="flex items-center gap-2 pt-4"><Clock className="h-5 w-5 text-primary" /> Schedule</CardTitle>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input type="date" value={event.eventStartDate} onChange={(e) => setEvent({ ...event, eventStartDate: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input type="date" value={event.eventEndDate} onChange={(e) => setEvent({ ...event, eventEndDate: e.target.value })} required />
                </div>
              </div>

              <div className="flex gap-3 pt-6 border-t">
                <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
                <Button type="submit" disabled={loading} className="gap-2">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  Create Event
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

export default CreateEvent;
