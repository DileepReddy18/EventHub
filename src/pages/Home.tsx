import { useEffect, useState } from "react";
import { getAllEvents } from "@/lib/api";
import { Event } from "@/lib/types";
import { Layout } from "@/components/Layout";
import { EventCard } from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, LayoutGrid, List, Plus, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function Home() {
  const navigate = useNavigate();

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  /* =======================
     🔹 PAGINATION (ADDED)
     ======================= */
  const [currentPage, setCurrentPage] = useState(1);
  const eventsPerPage = 12;

  const role = localStorage.getItem("userRole");
  const sessionId = localStorage.getItem("sessionId");

  useEffect(() => {
    getAllEvents()
      .then((res) => setEvents(res.data))
      .catch(() => console.error("Failed to load events"))
      .finally(() => setLoading(false));
  }, []);

  /* =======================
     🔹 FILTERING (UNCHANGED)
     ======================= */
  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.city.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || event.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  /* =======================
     🔹 PAGINATION LOGIC (ADDED)
     ======================= */
  const indexOfLastEvent = currentPage * eventsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
  const currentEvents = filteredEvents.slice(
    indexOfFirstEvent,
    indexOfLastEvent
  );

  const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);

  return (
    <Layout>
      {/* =======================
          HERO SECTION (UNCHANGED)
          ======================= */}
      <section className="border-b border-border/40 bg-gradient-to-b from-muted/50 to-background">
        <div className="container py-8 md:py-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                Find your next opportunity
              </h1>
              <p className="text-muted-foreground mt-2">
                {sessionId
                  ? `Welcome back! You have ${
                      filteredEvents.filter((e) => e.status === "UPCOMING")
                        .length
                    } upcoming events.`
                  : "Discover events and make a difference in your community."}
              </p>
            </div>

            {role === "ORGANIZER" && (
              <Button
                size="lg"
                onClick={() => navigate("/create-event")}
                className="gap-2"
              >
                <Plus className="h-5 w-5" />
                Create Event
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* =======================
          FILTERS SECTION (UNCHANGED)
          ======================= */}
      <section className="sticky top-16 z-40 bg-background/80 backdrop-blur-lg border-b border-border/40">
        <div className="container py-4">
          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by event name, location, or organizer..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1); // reset page on search
                }}
                className="pl-10 bg-muted/50"
              />
            </div>

            <div className="flex gap-3 items-center">
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value);
                  setCurrentPage(1); // reset page on filter
                }}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="UPCOMING">Upcoming</SelectItem>
                  <SelectItem value="ONGOING">Ongoing</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex items-center rounded-lg border border-border bg-muted/30 p-1">
                <Button
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setViewMode("grid")}
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "secondary" : "ghost"}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================
          EVENTS SECTION
          ======================= */}
      <section className="container py-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="rounded-lg border bg-card overflow-hidden">
                <Skeleton className="h-40 w-full" />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-16">
            <Calendar className="mx-auto h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No events found</h3>
          </div>
        ) : (
          <>
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                  : "flex flex-col gap-4"
              }
            >
              {currentEvents.map((event, index) => (
                <div key={event.eventId}>
                  <EventCard event={event} />
                </div>
              ))}
            </div>

            {/* =======================
                PAGINATION FOOTER (REAL)
                ======================= */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t">
              <p className="text-sm text-muted-foreground">
                Showing{" "}
                <strong>{indexOfFirstEvent + 1}</strong> to{" "}
                <strong>
                  {Math.min(indexOfLastEvent, filteredEvents.length)}
                </strong>{" "}
                of <strong>{filteredEvents.length}</strong> results
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  Previous
                </Button>

                {Array.from({ length: totalPages }).map((_, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    className={
                      currentPage === i + 1
                        ? "bg-primary text-primary-foreground"
                        : ""
                    }
                    onClick={() => setCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </Button>
                ))}

                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </section>
    </Layout>
  );
}

export default Home;
