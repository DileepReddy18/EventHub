import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { Layout } from "@/components/Layout";
import { MyEventCard } from "@/components/MyEventCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, Clock, Calendar, Star } from "lucide-react";
import type { Event } from "@/lib/types";

const BASE_URL = "http://localhost:8080";

export default function MyEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const role = localStorage.getItem("userRole");
  const sessionId = localStorage.getItem("sessionId");

  useEffect(() => {
    if (!sessionId || !role) {
      navigate("/login");
      return;
    }
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      const res =
        role === "ORGANIZER"
          ? await axios.get(`${BASE_URL}/event/my-events/organizer`, {
              params: { sessionId },
            })
          : await axios.get(`${BASE_URL}/event/my-events/volunteer`, {
              params: { sessionId },
            });

      setEvents(res.data);
    } catch (err) {
      console.error("Failed to load my events", err);
    } finally {
      setLoading(false);
    }
  };

  /* ==========================
     VOLUNTEER FILTERS
  ========================== */
  const registeredEvents = events.filter(
    (e) => e.registrationStatus === "REGISTERED"
  );

  const unregisteredEvents = events.filter(
    (e) => e.registrationStatus === "UNREGISTERED"
  );

  const feedbackEvents = events.filter(
    (e) => e.feedbackGiven === true
  );

  /* ==========================
     ORGANIZER FILTERS
  ========================== */
  const upcomingEvents = events.filter(
    (e) => e.status === "UPCOMING" || e.status === "ONGOING"
  );

  const completedEvents = events.filter(
    (e) => e.status === "COMPLETED"
  );

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">My Events</h1>
            <p className="text-muted-foreground mt-1">
              {role === "ORGANIZER"
                ? "Events you created"
                : "Events you registered or interacted with"}
            </p>
          </div>

          {role === "ORGANIZER" && (
            <Button onClick={() => navigate("/create-event")} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Event
            </Button>
          )}
        </div>

        {/* =====================
            ORGANIZER VIEW
        ===================== */}
        {role === "ORGANIZER" && (
          <Tabs defaultValue="upcoming">
            <TabsList className="mb-6">
              <TabsTrigger value="upcoming">
                Upcoming ({upcomingEvents.length})
              </TabsTrigger>
              <TabsTrigger value="completed">
                Completed ({completedEvents.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming">
              <EventList events={upcomingEvents} />
            </TabsContent>

            <TabsContent value="completed">
              <EventList events={completedEvents} />
            </TabsContent>
          </Tabs>
        )}

        {/* =====================
            VOLUNTEER VIEW
        ===================== */}
        {role === "VOLUNTEER" && (
          <Tabs defaultValue="registered">
            <TabsList className="mb-6">
              <TabsTrigger value="registered">
                <Clock className="h-4 w-4 mr-1" />
                Registered ({registeredEvents.length})
              </TabsTrigger>

              <TabsTrigger value="unregistered">
                <Calendar className="h-4 w-4 mr-1" />
                Unregistered ({unregisteredEvents.length})
              </TabsTrigger>

              <TabsTrigger value="feedback">
                <Star className="h-4 w-4 mr-1" />
                Feedback Given ({feedbackEvents.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="registered">
              <EventList events={registeredEvents} />
            </TabsContent>

            <TabsContent value="unregistered">
              <EventList events={unregisteredEvents} />
            </TabsContent>

            <TabsContent value="feedback">
              <EventList events={feedbackEvents} />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </Layout>
  );
}

/* ==========================
   SIMPLE LIST (NO GRID)
========================== */
function EventList({ events }: { events: Event[] }) {
  if (events.length === 0) {
    return (
      <Card className="p-10 text-center">
        <p className="text-muted-foreground">No events found</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {events.map((event) => (
        <MyEventCard key={event.eventId} event={event} />
      ))}
    </div>
  );
}
