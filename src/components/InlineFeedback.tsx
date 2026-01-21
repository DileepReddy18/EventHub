import { useState } from "react";
import { Star, Loader2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { submitFeedback } from "@/lib/api";
import { cn } from "@/lib/utils";

interface InlineFeedbackProps {
  eventId: string;
  emailId: string;
  feedbackGiven?: boolean;
}

export function InlineFeedback({ eventId, emailId, feedbackGiven }: InlineFeedbackProps) {
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(feedbackGiven || false);

  const getRatingLabel = (value: number) => {
    switch (value) {
      case 1: return "Poor";
      case 2: return "Fair";
      case 3: return "Good";
      case 4: return "Very Good";
      case 5: return "Excellent";
      default: return "Rate this event";
    }
  };

  const handleSubmit = async () => {
    if (rating < 1 || rating > 5) {
      toast({ variant: "destructive", title: "Please select a rating" });
      return;
    }

    setLoading(true);
    try {
      const res = await submitFeedback({
        eventId,
        emailId,
        rating,
      });

      if (res.data.status === "success") {
        setSubmitted(true);
        toast({ title: "Thank you for your feedback!" });
      } else {
        toast({ variant: "destructive", title: res.data.message || "Failed to submit" });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: err.response?.data?.message || "Submission failed" });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="p-4 rounded-lg bg-success/10 border border-success/20">
        <div className="flex items-center gap-2 text-success">
          <CheckCircle className="h-5 w-5" />
          <span className="font-medium">Feedback Submitted</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">Thank you for your rating!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">Rate this event</p>
      
      <div className="flex flex-col items-center gap-2">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              onMouseEnter={() => setHoverRating(value)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-1 transition-transform hover:scale-110 focus:outline-none"
              disabled={loading}
            >
              <Star
                className={cn(
                  "h-7 w-7 transition-colors",
                  (hoverRating || rating) >= value
                    ? "text-warning fill-warning"
                    : "text-muted-foreground/30"
                )}
              />
            </button>
          ))}
        </div>
        
        <span className={cn(
          "text-sm font-medium",
          (hoverRating || rating) >= 4 ? "text-success" : 
          (hoverRating || rating) >= 2 ? "text-warning" : 
          (hoverRating || rating) >= 1 ? "text-destructive" : "text-muted-foreground"
        )}>
          {getRatingLabel(hoverRating || rating)}
        </span>
      </div>

      <Button 
        onClick={handleSubmit} 
        disabled={loading || rating === 0}
        className="w-full gap-2"
        size="sm"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Star className="h-4 w-4" />
        )}
        {loading ? "Submitting..." : "Submit Rating"}
      </Button>
    </div>
  );
}

export default InlineFeedback;
