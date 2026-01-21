import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUserProfile } from "@/lib/api";
import { User } from "@/lib/types";
import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Mail,
  Phone,
  MapPin,
  Shield,
  Calendar,
  CheckCircle,
  Edit,
  Home,
  ChevronRight,
  Settings,
} from "lucide-react";

export function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const emailId = localStorage.getItem("emailId");

  useEffect(() => {
    if (!emailId) {
      navigate("/login");
      return;
    }

    getUserProfile(emailId)
      .then((res) => setUser(res.data))
      .catch(() => console.error("Failed to load profile"))
      .finally(() => setLoading(false));
  }, [emailId, navigate]);

  const getInitials = (email: string) => {
    return email.substring(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <Layout>
        <div className="container py-8 max-w-4xl">
          <Skeleton className="h-8 w-48 mb-8" />
          <Card>
            <div className="h-32 bg-gradient-to-r from-primary/20 to-primary/5" />
            <CardContent className="pt-0">
              <div className="flex flex-col items-center -mt-16">
                <Skeleton className="h-32 w-32 rounded-full" />
                <Skeleton className="h-8 w-48 mt-4" />
                <Skeleton className="h-4 w-32 mt-2" />
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <div className="container py-8 text-center">
          <p className="text-muted-foreground">Failed to load profile</p>
          <Button onClick={() => navigate("/login")} className="mt-4">
            Go to Login
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8 max-w-4xl">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <button
            onClick={() => navigate("/")}
            className="hover:text-foreground transition-colors flex items-center gap-1"
          >
            <Home className="h-4 w-4" />
            Home
          </button>
          <ChevronRight className="h-4 w-4" />
          <button
            onClick={() => navigate("/dashboard")}
            className="hover:text-foreground transition-colors flex items-center gap-1"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground font-medium">Profile</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold">My Profile</h1>
            <p className="text-muted-foreground">
              Manage your account details and preferences
            </p>
          </div>
          <Button onClick={() => navigate("/update")} className="gap-2">
            <Edit className="h-4 w-4" />
            Edit Profile
          </Button>
        </div>

        {/* Profile Card */}
        <Card className="overflow-hidden">
          {/* Banner */}
          <div className="h-32 bg-gradient-to-r from-primary/30 via-primary/20 to-primary/10 relative">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMwMDAiIGZpbGwtb3BhY2l0eT0iMC4wMiI+PHBhdGggZD0iTTM2IDM0djZoNnYtNmgtNnptMC0xMHY2aDZ2LTZoLTZ6bTEwIDB2Nmg2di02aC02em0wIDEwdjZoNnYtNmgtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-50" />
          </div>

          <CardContent className="pt-0 pb-8">
            {/* Avatar Section */}
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-16 sm:-mt-12 mb-8">
              <div className="relative">
                <Avatar className="h-32 w-32 border-4 border-card shadow-lg">
                  <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-semibold">
                    {getInitials(user.emailId)}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute bottom-2 right-2 h-4 w-4 rounded-full bg-success border-2 border-card" />
              </div>

              <div className="text-center sm:text-left sm:mb-2">
                <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
                  <h2 className="text-2xl font-bold">{user.emailId.split("@")[0]}</h2>
                  <Badge
                    variant="secondary"
                    className="bg-primary/10 text-primary"
                  >
                    {user.userRole === "ORGANIZER"
                      ? "Event Organizer"
                      : "Volunteer"}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1 flex-wrap justify-center sm:justify-start">
                  {/*<span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Member since 2024
                  </span>*/}
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {user.address}
                  </span>
                </div>
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email Address</p>
                  <p className="font-medium">{user.emailId}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone Number</p>
                  <p className="font-medium">{user.phoneNumber}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Physical Address</p>
                  <p className="font-medium">{user.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Shield className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Account Role</p>
                  <p className="font-medium">
                    {user.userRole === "ORGANIZER"
                      ? "Organizer (Full Access)"
                      : "Volunteer"}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6 border-t">
              <div className="flex items-center gap-2 text-sm text-success">
                <CheckCircle className="h-4 w-4" />
                Account Verified
              </div>
              <Button
                variant="link"
                className="text-primary"
                onClick={() => navigate("/resetpassword")}
              >
                Change Password
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

export default Profile;
