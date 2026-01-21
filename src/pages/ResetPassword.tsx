import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { resetPassword } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  Calendar,
  CheckCircle,
} from "lucide-react";

export function ResetPassword() {
  const navigate = useNavigate();
  const { toast } = useToast();

  // 🔴 CHANGE 1: get email from localStorage
  const emailId = localStorage.getItem("emailId");

  const [form, setForm] = useState({
    emailId: "",
    password: "",
    newPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // 🔴 CHANGE 2: auto-fill email on load (same as UpdateProfile)
  useEffect(() => {
    if (!emailId) {
      navigate("/login");
      return;
    }
    setForm((prev) => ({ ...prev, emailId }));
  }, [emailId, navigate]);

  const updateField = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await resetPassword(form);
      toast({
        title: "Password reset successful!",
        description: "You can now log in with your new password.",
      });
      navigate("/login");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Reset failed",
        description: error.response?.data?.message || "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = () => {
    const pwd = form.newPassword;
    if (!pwd) return { level: 0, text: "", color: "" };
    if (pwd.length < 8)
      return { level: 1, text: "Weak", color: "bg-destructive" };
    if (pwd.length >= 8 && /[0-9!@#$%^&*]/.test(pwd))
      return { level: 3, text: "Strong", color: "bg-success" };
    return { level: 2, text: "Medium", color: "bg-warning" };
  };

  const strength = passwordStrength();

  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/30 to-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-elevated border-border/50">
        <CardHeader className="text-center space-y-4 pb-2">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <Calendar className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>

          <h1 className="text-2xl font-bold">EventManager</h1>

          <div>
            <h2 className="text-xl font-semibold">Reset Password</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Update your password securely
            </p>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleReset} className="space-y-4">
            {/* 🔴 CHANGE 3: Email field read-only */}
            <div className="space-y-2">
              <Label>Email Address</Label>
              <div className="relative">
                <Mail className="input-icon" />
                <Input
                  value={form.emailId}
                  disabled
                  className="pl-10 bg-muted"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Email cannot be changed
              </p>
            </div>

            {/* Current password */}
            <div className="space-y-2">
              <Label>Current Password</Label>
              <div className="relative">
                <Lock className="input-icon" />
                <Input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={updateField}
                  className="pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* New password */}
            <div className="space-y-2">
              <Label>New Password</Label>
              <div className="relative">
                <Lock className="input-icon" />
                <Input
                  name="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={form.newPassword}
                  onChange={updateField}
                  className="pl-10 pr-10"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {form.newPassword && (
              <div className="p-3 bg-muted/50 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span>Password Strength</span>
                  <span>{strength.text}</span>
                </div>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Resetting...
                </>
              ) : (
                "Reset Password"
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex justify-center">
          <Link to="/login" className="text-sm text-primary flex gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

export default ResetPassword;
