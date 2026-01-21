import { useNavigate } from "react-router-dom";
import { Event } from "@/lib/types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, ArrowRight } from "lucide-react";
import { format } from "date-fns";

interface EventCardProps {
  event: Event;
}

// Vibrant gradient themes for cards
const cardGradients = [
  "from-orange-400 via-orange-500 to-amber-600",
  "from-teal-400 via-teal-500 to-cyan-600",
  "from-violet-500 via-purple-500 to-indigo-600",
  "from-rose-400 via-pink-500 to-fuchsia-600",
  "from-emerald-400 via-green-500 to-teal-600",
  "from-blue-400 via-blue-500 to-indigo-600",
];

export function EventCard({ event }: EventCardProps) {
  const navigate = useNavigate();

  // Get a consistent gradient based on event ID or name
  const getGradient = () => {
    const seed = event.eventId || event.name?.length || 0;
    return cardGradients[Number(seed) % cardGradients.length];
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "UPCOMING":
        return (
          <Badge className="bg-white/90 text-emerald-600 hover:bg-white border-0 shadow-sm backdrop-blur-sm">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Upcoming
          </Badge>
        );
      case "ONGOING":
        return (
          <Badge className="bg-white/90 text-blue-600 hover:bg-white border-0 shadow-sm backdrop-blur-sm">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-blue-500" />
            Ongoing
          </Badge>
        );
      case "COMPLETED":
        return (
          <Badge className="bg-white/90 text-gray-600 hover:bg-white border-0 shadow-sm backdrop-blur-sm">
            Completed
          </Badge>
        );
      default:
        return null;
    }
  };

  const formatEventDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "MMM dd, yyyy");
    } catch {
      return dateString;
    }
  };

  return (
    <Card className="group overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-card rounded-xl">
      <div className={`relative h-44 bg-gradient-to-br ${getGradient()} overflow-hidden`}>
        {/* Decorative elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-4 right-4 w-24 h-24 rounded-full bg-white/30 blur-xl" />
          <div className="absolute bottom-4 left-4 w-16 h-16 rounded-full bg-white/20 blur-lg" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-white/10 blur-2xl" />
        </div>
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23fff' fill-opacity='0.4' fill-rule='evenodd'%3E%3Cpath d='M0 40L40 0H20L0 20M40 40V20L20 40'/%3E%3C/g%3E%3C/svg%3E")`
        }} />
        
        {/* Status badge */}
        <div className="absolute top-3 left-3">{getStatusBadge(event.status)}</div>
        
        {/* Event icon/visual */}
        <div className="absolute bottom-4 right-4 text-white/30">
          <Calendar className="h-16 w-16" />
        </div>
        
        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/20 to-transparent" />
      </div>

      <CardContent className="pt-4 pb-2">
        <div className="mb-2">
          <p className="text-xs font-medium text-primary uppercase tracking-wider">
            Community Event
          </p>
          <h3 className="text-lg font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {event.name || event.eventName || "Untitled Event"}
          </h3>
        </div>

        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary/70" />
            <span>{formatEventDate(event.startDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary/70" />
            <span className="line-clamp-1">{event.city || event.address || "Location TBD"}</span>
          </div>
          {event.volunteersNeeded && (
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary/70" />
              <span>{event.volunteersNeeded} volunteers needed</span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-2 pb-4">
        <Button
          variant="ghost"
          className="w-full justify-between group/btn hover:bg-primary/5"
          onClick={() => navigate("/event-details", { state: { event } })}
        >
          View Details
          <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
        </Button>
      </CardFooter>
    </Card>
  );
}

export default EventCard;
