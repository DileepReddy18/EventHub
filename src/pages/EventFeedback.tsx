import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { submitFeedback } from "@/lib/api";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Star, MessageSquare, Calendar, MapPin, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export function EventFeedback() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const event = state?.event;
  const emailId = localStorage.getItem("emailId");

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating < 1 || rating > 5) {
      toast({ variant: "destructive", title: "Please select a rating between 1 and 5 stars" });
      return;
    }

    setLoading(true);
    try {
      const res = await submitFeedback({
        eventId: event.eventId,
        emailId: emailId || "",
        rating,
      });

      if (res.data.status === "success") {
        setSubmitted(true);
        toast({ title: "Thank you for your feedback!" });
      } else {
        toast({ variant: "destructive", title: res.data.message || "Failed to submit feedback" });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: err.response?.data?.message || "Submission failed" });
    } finally {
      setLoading(false);
    }
  };

  const getRatingLabel = (value: number) => {
    switch (value) {
      case 1: return "Poor";
      case 2: return "Fair";
      case 3: return "Good";
      case 4: return "Very Good";
      case 5: return "Excellent";
      default: return "Select rating";
    }
  };

  if (submitted) {
    return (
      <Layout>
        <div className="container py-16 max-w-lg">
          <Card className="text-center">
            <CardContent className="pt-12 pb-8">
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-success/10 mb-6">
                <Star className="h-10 w-10 text-success fill-success" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Thank You!</h2>
              <p className="text-muted-foreground mb-6">
                Your feedback for "{event.name}" has been submitted successfully. We appreciate you taking the time to share your experience.
              </p>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={() => navigate("/")}>
                  Back to Events
                </Button>
                <Button onClick={() => navigate("/dashboard")}>
                  Go to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8 max-w-2xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>

        <Card>
          <CardHeader className="text-center pb-2">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mx-auto mb-4">
              <MessageSquare className="h-7 w-7 text-primary" />
            </div>
            <CardTitle className="text-2xl">Share Your Experience</CardTitle>
            <CardDescription>
              Help us improve by sharing your feedback about this event
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Event Info */}
            <div className="p-4 bg-muted/50 rounded-lg space-y-2">
              <h3 className="font-semibold">{event.name}</h3>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> {event.city}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" /> {event.startDate}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Star Rating */}
              <div className="space-y-3">
                <Label className="text-base">How would you rate this event?</Label>
                <div className="flex flex-col items-center gap-3">
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        onMouseEnter={() => setHoverRating(value)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transition-transform hover:scale-110 focus:outline-none"
                      >
                        <Star
                          className={cn(
                            "h-10 w-10 transition-colors",
                            (hoverRating || rating) >= value
                              ? "text-warning fill-warning"
                              : "text-muted-foreground/30"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                  <span className={cn(
                    "text-sm font-medium transition-colors",
                    rating >= 4 ? "text-success" : rating >= 2 ? "text-warning" : rating >= 1 ? "text-destructive" : "text-muted-foreground"
                  )}>
                    {getRatingLabel(hoverRating || rating)}
                  </span>
                </div>
              </div>

              {/* Comment (Optional) */}
              {/*<div className="space-y-2">
                <Label htmlFor="comment">Additional Comments (Optional)</Label>
                <Textarea
                  id="comment"
                  placeholder="Tell us what you liked or what could be improved..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                />
              </div>*/}

              {/* Submit */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(-1)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading || rating === 0}
                  className="flex-1 gap-2"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Submit Feedback
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

export default EventFeedback;
