import { ReactNode } from "react";
import authHero from "@/assets/auth-hero.jpg";
import { Calendar } from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  heroTitle?: string;
  heroSubtitle?: string;
}

export function AuthLayout({
  children,
  title,
  subtitle,
  heroTitle = "Connect, Organize, Celebrate.",
  heroSubtitle = "Join thousands of event organizers and volunteers making moments that matter.",
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Hero Image */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <img
          src={authHero}
          alt="Event crowd"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 auth-hero-overlay" />
        <div className="relative z-10 flex flex-col justify-between p-8 w-full">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Calendar className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>

          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
              {heroTitle}
            </h1>
            <p className="text-lg text-white/80 max-w-md">{heroSubtitle}</p>

            <div className="flex items-center gap-3 mt-8">
              <div className="flex -space-x-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/60 border-2 border-white/20 flex items-center justify-center text-xs text-white font-medium"
                  >
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <p className="text-white/70 text-sm">+2k members joined this week</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 bg-card">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              {title}
            </h2>
            <p className="text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
