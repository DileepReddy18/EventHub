import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { deleteEvent, registerEvent, unregisterEvent, getEventRegistrations, getEventParticipants } from "@/lib/api";
import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/StatusBadge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EventStatsChart } from "@/components/EventStatsChart";
import { InlineFeedback } from "@/components/InlineFeedback";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Users, Edit, Trash2, UserPlus, UserMinus, ClipboardCheck, ArrowLeft, UserCheck, Loader2 } from "lucide-react";

export function EventDetails() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const event = state?.event;
  const role = localStorage.getItem("userRole");
  const emailId = localStorage.getItem("emailId");
  
  const [isRegistered, setIsRegistered] = useState<boolean | null>(null);
  const [registrationCount, setRegistrationCount] = useState(0);
  const [maxRegistrations, setMaxRegistrations] = useState(0);
  const [participants, setParticipants] = useState<string[]>([]);
  const [participantCount, setParticipantCount] = useState(0);
  const [loadingParticipants, setLoadingParticipants] = useState(false);
  const [loadingRegistration, setLoadingRegistration] = useState(true);
  const [loadingAction, setLoadingAction] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);

  useEffect(() => {
    if (event?.eventId) {
      // Fetch registration data and check if current volunteer is registered
      getEventRegistrations(event.eventId)
        .then((res) => {
          const volunteers = res.data.volunteers || [];
          const total = res.data.totalRegistrations || volunteers.length || 0;
          setRegistrationCount(total);
          
          // Set max registrations from event data
          setMaxRegistrations(event.maxAllowedRegistrations || event.volunteersNeeded || 0);
          
          // Check if current user is in the registered list (for volunteers)
          if (role === "VOLUNTEER" && emailId) {
            const userRegistered = volunteers.some(
              (email: string) => email.toLowerCase() === emailId.toLowerCase()
            );
            setIsRegistered(userRegistered);
          } else {
            setIsRegistered(false);
          }
        })
        .catch(() => {
          console.error("Failed to load registration count");
          // Fallback to event data
          setIsRegistered(event?.registrationStatus === "REGISTERED");
        })
        .finally(() => {
          setLoadingRegistration(false);
        });

      // Load participants for the chart (for ongoing/completed events)
      if (event.status === "ONGOING" || event.status === "COMPLETED") {
        getEventParticipants(event.eventId)
          .then((res) => {
            setParticipants(res.data.volunteers || []);
            setParticipantCount(res.data.totalRegistrations || res.data.volunteers?.length || 0);
          })
          .catch(() => {
            console.error("Failed to load participants");
          });
      }
    }
  }, [event?.eventId, emailId, role, event?.status]);

  const loadParticipants = async () => {
    if (!event?.eventId) return;
    setLoadingParticipants(true);
    try {
      const res = await getEventParticipants(event.eventId);
      setParticipants(res.data.volunteers || []);
      setParticipantCount(res.data.totalRegistrations || res.data.volunteers?.length || 0);
    } catch {
      toast({ variant: "destructive", title: "Failed to load participants" });
    } finally {
      setLoadingParticipants(false);
    }
  };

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

  const isOwner = event.organizerId === emailId;
  const status = event.status;

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    setLoadingDelete(true);
    try {
      await deleteEvent(String(event.eventId));
      toast({ title: "Event deleted successfully" });
      navigate("/");
    } catch (err: any) {
      const message = err.response?.data?.message || err.response?.data || "Delete failed";
      toast({ variant: "destructive", title: typeof message === 'string' ? message : "Delete failed" });
    } finally {
      setLoadingDelete(false);
    }
  };

  const handleRegister = async () => {
    setLoadingAction(true);
    try {
      const res = await registerEvent(String(event.eventId));
      toast({ title: res.data.message || "Registered successfully!" });
      setIsRegistered(true);
      setRegistrationCount(prev => prev + 1);
    } catch (err: any) {
      const message = err.response?.data?.message || "Registration failed";
      if (/invalid session/i.test(message)) {
        localStorage.removeItem("sessionId");
        toast({
          variant: "destructive",
          title: "Session expired",
          description: "Please log in again.",
        });
        navigate("/login");
        return;
      }
      toast({ variant: "destructive", title: message });
    } finally {
      setLoadingAction(false);
    }
  };

  const handleUnregister = async () => {
    setLoadingAction(true);
    try {
      const res = await unregisterEvent(String(event.eventId));
      toast({ title: res.data.message || "Unregistered successfully" });
      setIsRegistered(false);
      setRegistrationCount(prev => Math.max(0, prev - 1));
    } catch (err: any) {
      const message = err.response?.data?.message || "Unregister failed";
      if (/invalid session/i.test(message)) {
        localStorage.removeItem("sessionId");
        toast({
          variant: "destructive",
          title: "Session expired",
          description: "Please log in again.",
        });
        navigate("/login");
        return;
      }
      toast({ variant: "destructive", title: message });
    } finally {
      setLoadingAction(false);
    }
  };

  return (
    <Layout>
      <div className="container py-8 max-w-5xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Events
        </Button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="overflow-hidden">
              <div className="relative h-64 bg-gradient-to-br from-primary/30 to-primary/10">
                <div className="absolute top-4 left-4"><StatusBadge status={status} /></div>
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-card p-6">
                  <h1 className="text-3xl font-bold">{event.name || event.eventName}</h1>
                </div>
              </div>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 mb-6 w-fit">
                  <Users className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Registrations</p>
                    <p className="font-semibold">{registrationCount} / {maxRegistrations || event.maxAllowedRegistrations || event.volunteersNeeded || "N/A"}</p>
                  </div>
                </div>
                <h3 className="font-semibold mb-2">Event Overview</h3>
                <p className="text-muted-foreground">{event.description || "Join us for this exciting community event. Make a difference and meet new people!"}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Location</h3>
                </div>
                <p className="text-muted-foreground">
                  {event.address || event.location || "Address not available"}
                  {(event.address || event.location) && event.city ? ", " : ""}
                  {event.city || ""}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Date & Time</p>
                  <p className="font-semibold">{event.startDate} - {event.endDate}</p>
                </div>

                {/* VOLUNTEER CONTROLS */}
                {role === "VOLUNTEER" && status === "UPCOMING" && (
                  loadingRegistration ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <>
                      <Button 
                        className="w-full gap-2" 
                        onClick={handleRegister} 
                        disabled={isRegistered === true || loadingAction}
                      >
                        {loadingAction && !isRegistered ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <UserPlus className="h-4 w-4" />
                        )}
                        {loadingAction && !isRegistered ? "Registering..." : "Register for Event"}
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full gap-2" 
                        onClick={handleUnregister} 
                        disabled={isRegistered === false || loadingAction}
                      >
                        {loadingAction && isRegistered ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <UserMinus className="h-4 w-4" />
                        )}
                        {loadingAction && isRegistered ? "Unregistering..." : "Unregister"}
                      </Button>
                    </>
                  )
                )}

                {/* Ongoing events - only show for volunteers */}
                {role === "VOLUNTEER" && status === "ONGOING" && (
                  <>
                    <Button variant="outline" className="w-full gap-2" disabled>
                      <UserPlus className="h-4 w-4" /> Register (Not Allowed)
                    </Button>
                    <Button variant="outline" className="w-full gap-2" disabled>
                      <UserMinus className="h-4 w-4" /> Unregister (Not Allowed)
                    </Button>
                  </>
                )}

                {role === "VOLUNTEER" && status === "COMPLETED" && (
                  <InlineFeedback 
                    eventId={String(event.eventId)} 
                    emailId={emailId || ""} 
                    feedbackGiven={event.feedbackGiven}
                  />
                )}

                {/* ORGANIZER CONTROLS */}
                {role === "ORGANIZER" && isOwner && (
                  <div className="space-y-3 pt-4 border-t">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Organizer Controls</p>
                    
                    <div className="space-y-2">
                      {/* UPCOMING: Edit + Delete */}
                      {status === "UPCOMING" && (
                        <>
                          <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => navigate("/update-event", { state: event })}>
                            <Edit className="h-4 w-4 mr-2" /> Edit Event
                          </Button>
                          <Button variant="outline" size="sm" className="w-full justify-start text-destructive hover:text-destructive" onClick={handleDelete} disabled={loadingDelete}>
                            {loadingDelete ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" />}
                            {loadingDelete ? "Deleting..." : "Delete Event"}
                          </Button>
                        </>
                      )}

                      {/* ONGOING: Check-in + Total Participants + Delete */}
                      {status === "ONGOING" && (
                        <>
                          <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => navigate("/event-checkin", { state: { event } })}>
                            <ClipboardCheck className="h-4 w-4 mr-2" /> Check-in Volunteers
                          </Button>
                          
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm" className="w-full justify-start" onClick={loadParticipants}>
                                <UserCheck className="h-4 w-4 mr-2" /> Total Participants
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Event Participants</DialogTitle>
                                <DialogDescription>
                                  Volunteers who registered and checked in for this event
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                  <Badge variant="secondary" className="text-sm">
                                    {participantCount} Checked In
                                  </Badge>
                                  <Badge variant="outline" className="text-sm">
                                    {registrationCount} Registered
                                  </Badge>
                                </div>
                                {loadingParticipants ? (
                                  <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                  </div>
                                ) : participants.length === 0 ? (
                                  <p className="text-center text-muted-foreground py-8">No participants checked in yet</p>
                                ) : (
                                  <ScrollArea className="h-[300px]">
                                    <div className="space-y-2">
                                      {participants.map((email, index) => (
                                        <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                                            {email.substring(0, 2).toUpperCase()}
                                          </div>
                                          <span className="text-sm">{email}</span>
                                          <Badge variant="outline" className="ml-auto text-xs">Checked In</Badge>
                                        </div>
                                      ))}
                                    </div>
                                  </ScrollArea>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>

                          <Button variant="outline" size="sm" className="w-full justify-start text-destructive hover:text-destructive" onClick={handleDelete} disabled={loadingDelete}>
                            {loadingDelete ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" />}
                            {loadingDelete ? "Deleting..." : "Delete Event"}
                          </Button>
                        </>
                      )}

                      {/* COMPLETED: Total Participants + Delete */}
                      {status === "COMPLETED" && (
                        <>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm" className="w-full justify-start" onClick={loadParticipants}>
                                <UserCheck className="h-4 w-4 mr-2" /> Total Participants
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Event Participants</DialogTitle>
                                <DialogDescription>
                                  Volunteers who registered and checked in for this event
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                  <Badge variant="secondary" className="text-sm">
                                    {participantCount} Checked In
                                  </Badge>
                                  <Badge variant="outline" className="text-sm">
                                    {registrationCount} Registered
                                  </Badge>
                                </div>
                                {loadingParticipants ? (
                                  <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                  </div>
                                ) : participants.length === 0 ? (
                                  <p className="text-center text-muted-foreground py-8">No participants checked in</p>
                                ) : (
                                  <ScrollArea className="h-[300px]">
                                    <div className="space-y-2">
                                      {participants.map((email, index) => (
                                        <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                                            {email.substring(0, 2).toUpperCase()}
                                          </div>
                                          <span className="text-sm">{email}</span>
                                          <Badge variant="outline" className="ml-auto text-xs">Checked In</Badge>
                                        </div>
                                      ))}
                                    </div>
                                  </ScrollArea>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>

                          <Button variant="outline" size="sm" className="w-full justify-start text-destructive hover:text-destructive" onClick={handleDelete} disabled={loadingDelete}>
                            {loadingDelete ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" />}
                            {loadingDelete ? "Deleting..." : "Delete Event"}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Registration Stats Chart for All Users */}
            <EventStatsChart
              registrations={registrationCount}
              participants={participantCount}
              maxRegistrations={maxRegistrations}
              eventStatus={status}
            />
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default EventDetails;
