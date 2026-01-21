import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: "UPCOMING" | "ONGOING" | "COMPLETED";
}

export function StatusBadge({ status }: StatusBadgeProps) {
  switch (status) {
    case "UPCOMING":
      return (
        <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-0 gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          Upcoming
        </Badge>
      );
    case "ONGOING":
      return (
        <Badge className="bg-success/10 text-success hover:bg-success/20 border-0 gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Ongoing
        </Badge>
      );
    case "COMPLETED":
      return (
        <Badge variant="secondary" className="border-0">
          Completed
        </Badge>
      );
    default:
      return null;
  }
}

export default StatusBadge;
