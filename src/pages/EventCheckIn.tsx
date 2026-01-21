import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { checkInEvent, getEventRegistrations } from "@/lib/api";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2,
  ArrowLeft,
  ClipboardCheck,
  Users,
  Mail,
  MapPin,
  Calendar,
  CheckCircle,
  UserCheck,
  Download,
} from "lucide-react";

export function EventCheckIn() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const event = state?.event;
  const sessionId = localStorage.getItem("sessionId");

  const [volunteerEmail, setVolunteerEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [registrations, setRegistrations] = useState<string[]>([]);
  const [totalRegistrations, setTotalRegistrations] = useState(0);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);
  const [checkedIn, setCheckedIn] = useState<string[]>([]);

  if (!event) {
    return (
      <Layout>
        <div className="container py-16 text-center">
          <h2 className="text-2xl font-bold mb-4">No Event Data</h2>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </Layout>
    );
  }

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!volunteerEmail.trim()) {
      toast({ variant: "destructive", title: "Please enter volunteer email" });
      return;
    }

    setLoading(true);
    try {
      const res = await checkInEvent({
        eventId: event.eventId,
        volunteerEmail,
        sessionId,
      });

      if (res.data.status === "success") {
        toast({ title: "Check-in successful!", description: `${volunteerEmail} has been checked in.` });
        setCheckedIn([...checkedIn, volunteerEmail.toLowerCase()]);
        setVolunteerEmail("");
      } else {
        toast({ variant: "destructive", title: res.data.message || "Check-in failed" });
      }
    } catch {
      toast({ variant: "destructive", title: "Server error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const loadRegistrations = async () => {
    setLoadingRegistrations(true);
    try {
      const res = await getEventRegistrations(event.eventId);
      setRegistrations(res.data.volunteers || []);
      setTotalRegistrations(res.data.totalRegistrations || 0);
    } catch {
      toast({ variant: "destructive", title: "Failed to load registrations" });
    } finally {
      setLoadingRegistrations(false);
    }
  };

  return (
    <Layout>
      <div className="container py-8 max-w-4xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Event
        </Button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Check-in Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardCheck className="h-5 w-5 text-primary" />
                  Event Check-in
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Event Info */}
                <div className="p-4 bg-muted/50 rounded-lg space-y-3">
                  <h3 className="font-semibold text-lg">{event.name}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" /> {event.city}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" /> {event.startDate}
                    </span>
                  </div>
                </div>

                {/* Check-in Form */}
                <form onSubmit={handleCheckIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="volunteerEmail">Volunteer Email</Label>
                    <div className="relative">
                      <Mail className="input-icon" />
                      <Input
                        id="volunteerEmail"
                        type="email"
                        placeholder="volunteer@example.com"
                        value={volunteerEmail}
                        onChange={(e) => setVolunteerEmail(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Enter the registered email of the volunteer to check them in
                    </p>
                  </div>

                  <Button type="submit" disabled={loading} className="w-full gap-2">
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <UserCheck className="h-4 w-4" />
                    )}
                    Confirm Check-in
                  </Button>
                </form>

                {/* Recently Checked In */}
                {checkedIn.length > 0 && (
                  <div className="pt-4 border-t">
                    <h4 className="text-sm font-medium mb-3">Recently Checked In</h4>
                    <div className="flex flex-wrap gap-2">
                      {checkedIn.map((email, index) => (
                        <Badge key={index} variant="secondary" className="gap-1.5 bg-success/10 text-success">
                          <CheckCircle className="h-3 w-3" />
                          {email}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full gap-2"
                      onClick={loadRegistrations}
                    >
                      <Users className="h-4 w-4" />
                      View All Registrations
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Registered Volunteers</DialogTitle>
                      <DialogDescription>
                        Total registrations: {totalRegistrations}
                      </DialogDescription>
                    </DialogHeader>
                    {loadingRegistrations ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin" />
                      </div>
                    ) : registrations.length === 0 ? (
                      <p className="text-center py-8 text-muted-foreground">
                        No registrations yet
                      </p>
                    ) : (
                      <ScrollArea className="h-72">
                        <div className="space-y-2">
                          {registrations.map((email, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                  <span className="text-xs font-medium text-primary">
                                    {email.substring(0, 2).toUpperCase()}
                                  </span>
                                </div>
                                <span className="text-sm">{email}</span>
                              </div>
                              {checkedIn.includes(email.toLowerCase()) && (
                                <Badge variant="secondary" className="bg-success/10 text-success text-xs">
                                  Checked In
                                </Badge>
                              )}
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </DialogContent>
                </Dialog>

                {/*<Button variant="outline" className="w-full gap-2 mt-3">
                  <Download className="h-4 w-4" />
                  Export List
                </Button>*/}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-3">
                    <Users className="h-8 w-8 text-primary" />
                  </div>
                  <p className="text-3xl font-bold">{checkedIn.length}</p>
                  <p className="text-sm text-muted-foreground">Volunteers Checked In</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default EventCheckIn;
