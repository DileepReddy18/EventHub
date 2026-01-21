import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getUserProfile, getAllEvents } from "@/lib/api";
import { Event } from "@/lib/types";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  Calendar,
  CalendarCheck,
  TrendingUp,
  Search,
  Filter,
  Plus,
  ArrowRight,
  LayoutDashboard,
  Settings,
  BarChart3,
  LogOut,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Dashboard() {
  const navigate = useNavigate();
  
  const [userRole, setUserRole] = useState("");
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const emailId = localStorage.getItem("emailId");

  useEffect(() => {
    if (!emailId) {
      navigate("/login");
      return;
    }

    Promise.all([getUserProfile(emailId), getAllEvents()])
      .then(([profileRes, eventsRes]) => {
        setUserRole(profileRes.data.userRole);
        setEvents(eventsRes.data);
      })
      .catch(() => console.error("Failed to load dashboard data"))
      .finally(() => setLoading(false));
  }, [emailId, navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };
  
  const upcomingEvents = events.filter((e) => e.status === "UPCOMING");
  const ongoingEvents = events.filter((e) => e.status === "ONGOING");
  const completedEvents = events.filter(
  (e) => e.status === "COMPLETED"
);


  /* =========================
     STATS (Total Registrations Removed)
  ========================= */
  const stats = [
    {
      label: "Active Events",
      value: ongoingEvents.length.toString(),
     // change: "0%",
      icon: CalendarCheck,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    /*{
      label: "Volunteers Needed",
      value: "15",
      //change: "+5%",
      icon: Users,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },*/
    {
    label: "Completed Events",
    value: completedEvents.length.toString(),
    //change: "+5%",
    icon: CalendarCheck,
    color: "text-success",
    bgColor: "bg-success/10",
   },
    {
      label: "Upcoming Events",
      value: upcomingEvents.length.toString(),
      //change: "+8%",
      icon: Calendar,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
  ];

  /* =========================
     SIDEBAR (Volunteers Removed)
  ========================= */
  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", active: true },
    //{ icon: Calendar, label: "My Events", active: false },
    {icon: Calendar, label: "My Events", active: true,path: "/my-events"},
    //{ icon: BarChart3, label: "Analytics", active: false },
    //{ icon: Settings, label: "Settings", active: false },
  ];

  if (loading) {
    return (
      <Layout showHeader={false}>
        <div className="flex min-h-screen">
          <div className="w-64 border-r bg-card p-4">
            <Skeleton className="h-10 w-full mb-8" />
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full mb-2" />
            ))}
          </div>
          <div className="flex-1 p-8">
            <Skeleton className="h-8 w-64 mb-8" />
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout showHeader={false}>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden md:flex w-64 flex-col border-r bg-card">
          <div className="p-6">
            <Link to="/" className="flex items-center gap-2 font-bold text-xl">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Calendar className="h-4 w-4 text-primary-foreground" />
              </div>
              <span>EventHub</span>
            </Link>
          </div>

          <nav className="flex-1 px-4 space-y-1">
          { /* {navItems.map((item) => (
              <button
                key={item.label}
                className={cn(
                  "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  item.active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </button>
            ))}*/}
            {navItems.map((item) => (
  <button
    key={item.label}
    onClick={() => navigate(item.path)}
    className={cn(
      "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
      location.pathname === item.path
        ? "bg-primary/10 text-primary"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    )}
  >
    <item.icon className="h-5 w-5" />
    {item.label}
  </button>
))}

          </nav>

          <div className="p-4 mt-auto border-t space-y-2">
            {userRole === "ORGANIZER" && (
              <Button
                className="w-full gap-2"
                onClick={() => navigate("/create-event")}
              >
                <Plus className="h-4 w-4" />
                Create Event
              </Button>
            )}

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-medium">
                {emailId?.substring(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {emailId?.split("@")[0]}
                </p>
                <p className="text-xs text-muted-foreground">{userRole}</p>
              </div>
            </div>

            <Button
              variant="ghost"
              className="w-full justify-start gap-2 text-muted-foreground"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {/* Top Bar */}
          <header className="sticky top-0 z-40 flex items-center justify-between gap-4 border-b bg-background/80 backdrop-blur-lg px-6 py-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search events..."
                className="pl-10 bg-muted/50"
              />
            </div>
          </header>

          <div className="p-6 lg:p-8">
            {/* Header */}
            <div className="flex justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold">
                  Good afternoon, {emailId?.split("@")[0]}
                </h1>
                <p className="text-muted-foreground">
                  Here's what's happening with your events today.
                </p>
              </div>
              {/*<Button variant="outline" className="gap-2">
                <FileText className="h-4 w-4" />
                Export Report
              </Button>*/}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {stats.map((stat) => (
                <Card key={stat.label}>
                  <CardContent className="p-6">
                    <div className="flex justify-between mb-4">
                      <div className={cn("p-2 rounded-lg", stat.bgColor)}>
                        <stat.icon className={cn("h-5 w-5", stat.color)} />
                      </div>
                      <Badge className="bg-success/10 text-success text-xs">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        {stat.change}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Active Events */}
            <Card>
              <CardHeader>
                <CardTitle>Active Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-[2fr_1fr_1fr] text-xs font-medium text-muted-foreground border-b pb-2">
                  <div>Event Name</div>
                  <div>Date</div>
                  <div>Status</div>
                </div>

                {events.slice(0, 5).map((event) => (
                  <div
                    key={event.eventId}
                    className="grid grid-cols-[2fr_1fr_1fr] py-3 text-sm items-center"
                  >
                    <div className="font-medium pr-4 truncate">
                      {event.name}
                    </div>
                    <div>{event.startDate}</div>
                    <Badge className="w-fit">
                      {event.status}
                    </Badge>
                  </div>
                ))}

                <Button
                  variant="link"
                  className="mt-4 p-0"
                  onClick={() => navigate("/")}
                >
                  View All Events <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </Layout>
  );
}

export default Dashboard;
