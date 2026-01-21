import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { updateEvent } from "@/lib/api";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Info, MapPin, Clock, AlertTriangle, Save, Building, Users } from "lucide-react";

export function UpdateEvent() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const today = new Date();
  const startDate = new Date(state?.startDate);
  const isUpcoming = startDate > today;
  const isEditable = isUpcoming;

  const [eventName, setEventName] = useState(state?.name || "");
  const [address, setAddress] = useState(state?.address || "");
  const [city, setCity] = useState(state?.city || "");
  const [eventStartDate, setEventStartDate] = useState(state?.startDate || "");
  const [eventEndDate, setEventEndDate] = useState(state?.endDate || "");
  const [maxAllowedRegistrations, setMaxAllowedRegistrations] = useState(state?.volunteersNeeded || state?.maxAllowedRegistrations || "");
  const [registrationAllowed, setRegistrationAllowed] = useState(state?.registrationAllowed ?? true);
  const [loading, setLoading] = useState(false);

  if (!state) {
    return (
      <Layout>
        <div className="container py-16 text-center">
          <h2 className="text-2xl font-bold mb-4">No Event Data</h2>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </Layout>
    );
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await updateEvent({
        eventId: state.eventId,
        eventName,
        address,
        city,
        eventStartDate,
        eventEndDate,
        maxAllowedRegistrations: maxAllowedRegistrations.toString(),
        registrationAllowed,
        sessionId: localStorage.getItem("sessionId"),
      });

      if (response.data.status === "success") {
        toast({ title: "Event updated successfully!" });
        navigate(-1);
      } else {
        toast({ variant: "destructive", title: response.data.message || "Update failed" });
      }
    } catch {
      toast({ variant: "destructive", title: "Server error. Please try again." });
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
          <h1 className="text-3xl font-bold">Update Event</h1>
          <p className="text-muted-foreground">Modify the event details below.</p>
        </div>

        {!isEditable && (
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Editing is not available.</strong> You can only update upcoming events. Ongoing and completed events cannot be modified.
            </AlertDescription>
          </Alert>
        )}

        <Card className={!isEditable ? "opacity-60" : ""}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" /> Event Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdate} className="space-y-6">
              <div className="space-y-2">
                <Label>Event Name</Label>
                <Input
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  placeholder="Event Name"
                  disabled={!isEditable}
                  required
                />
              </div>

              <CardTitle className="flex items-center gap-2 pt-4">
                <MapPin className="h-5 w-5 text-primary" /> Location
              </CardTitle>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>City</Label>
                  <div className="relative">
                    <Building className="input-icon" />
                    <Input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      className="pl-10"
                      disabled={!isEditable}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <div className="relative">
                    <MapPin className="input-icon" />
                    <Input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Address"
                      className="pl-10"
                      disabled={!isEditable}
                      required
                    />
                  </div>
                </div>
              </div>

              <CardTitle className="flex items-center gap-2 pt-4">
                <Clock className="h-5 w-5 text-primary" /> Schedule
              </CardTitle>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input
                    type="date"
                    value={eventStartDate}
                    onChange={(e) => setEventStartDate(e.target.value)}
                    disabled={!isEditable}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input
                    type="date"
                    value={eventEndDate}
                    onChange={(e) => setEventEndDate(e.target.value)}
                    disabled={!isEditable}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Max Registrations</Label>
                <div className="relative max-w-xs">
                  <Users className="input-icon" />
                  <Input
                    type="number"
                    value={maxAllowedRegistrations}
                    onChange={(e) => setMaxAllowedRegistrations(e.target.value)}
                    placeholder="100"
                    className="pl-10"
                    disabled={!isEditable}
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <Label className="text-base">Registration Status</Label>
                  <p className="text-sm text-muted-foreground">
                    {registrationAllowed ? "Volunteers can register for this event" : "Registration is currently closed"}
                  </p>
                </div>
                <Switch
                  checked={registrationAllowed}
                  onCheckedChange={setRegistrationAllowed}
                  disabled={!isEditable}
                />
              </div>

              <div className="flex gap-3 pt-6 border-t">
                <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={!isEditable || loading} className="gap-2">
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

export default UpdateEvent;
