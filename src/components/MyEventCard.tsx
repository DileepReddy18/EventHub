import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/StatusBadge";
import type { Event } from "@/lib/types";

interface MyEventCardProps {
  event: Event;
}

export function MyEventCard({ event }: MyEventCardProps) {
  const navigate = useNavigate();

  return (
    <Card className="p-4 flex justify-between items-center">
      <div>
        <h3 className="font-semibold text-lg">
          {event.name || event.eventName}
        </h3>

        <div className="flex gap-2 mt-2 flex-wrap">
          {/* Event lifecycle status */}
          <StatusBadge status={event.status} />

          {/* Registration status */}
          {event.registrationStatus && (
            <Badge variant="outline">
              {event.registrationStatus}
            </Badge>
          )}

          {/* Feedback badge */}
          {event.feedbackGiven && (
            <Badge className="bg-green-100 text-green-700">
              FEEDBACK GIVEN
            </Badge>
          )}
        </div>
      </div>

      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          navigate("/event-details", { state: { event } })
        }
      >
        View
      </Button>
    </Card>
  );
}

export default MyEventCard;

