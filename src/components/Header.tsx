import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getUserProfile } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar, LogOut, User, Plus, LayoutDashboard, Bell } from "lucide-react";

export function Header() {
  const navigate = useNavigate();
  const sessionId = localStorage.getItem("sessionId");
  const emailId = localStorage.getItem("emailId");
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    if (sessionId && emailId) {
      getUserProfile(emailId)
        .then((res) => {
          setRole(res.data.userRole);
          localStorage.setItem("userRole", res.data.userRole);
        })
        .catch(() => {
          console.error("Failed to load role");
        });
    }
  }, [sessionId, emailId]);

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  const getInitials = (email: string) => {
    return email.substring(0, 2).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-card/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Calendar className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-foreground">EventHub</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Events
          </Link>
          {sessionId && (
            <Link
              to="/dashboard"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Dashboard
            </Link>
                        //<>
              //<Link
                //to="/my-events"
                //className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              //>
               //</> My Events
              //</Link>
              //<Link
                //to="/dashboard"
                //className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              //>
              //  Dashboard
              //</header></Link>
           // </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {!sessionId ? (
            <>
              <Button variant="ghost" onClick={() => navigate("/login")}>
                Sign In
              </Button>
              <Button onClick={() => navigate("/register")}>Get Started</Button>
            </>
          ) : (
            <>
              {/*{role === "ORGANIZER" && (
                <Button onClick={() => navigate("/create-event")} className="gap-2">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Create Event</span>
                </Button>
              )}*/}

              {/*<Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-destructive" />
              </Button>*/}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                        {emailId ? getInitials(emailId) : "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center gap-2 p-2">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                        {emailId ? getInitials(emailId) : "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col space-y-0.5">
                      <p className="text-sm font-medium">{emailId}</p>
                      <p className="text-xs text-muted-foreground">{role}</p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
