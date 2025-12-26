import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Activity, Heart, Shield, ArrowRight } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    // Redirect if already authenticated
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">CareConnect</span>
          </div>
          <Link to="/login">
            <Button variant="outline">Sign In</Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="container mx-auto max-w-4xl text-center">
          <div className="mb-8">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Digital Healthcare Platform
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Eliminating handwritten prescriptions with AI-powered decision support
            </p>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="p-6 rounded-lg border bg-card">
              <Activity className="h-10 w-10 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Patient Triage</h3>
              <p className="text-sm text-muted-foreground">
                ML-powered urgency assessment based on vital signs
              </p>
            </div>
            <div className="p-6 rounded-lg border bg-card">
              <Heart className="h-10 w-10 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Drug Recommendations</h3>
              <p className="text-sm text-muted-foreground">
                Intelligent medication suggestions with allergy checks
              </p>
            </div>
            <div className="p-6 rounded-lg border bg-card">
              <Shield className="h-10 w-10 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Drug Verification</h3>
              <p className="text-sm text-muted-foreground">
                Verify medication authenticity and safety
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="flex gap-4 justify-center">
            <Link to="/login">
              <Button size="lg" className="gap-2">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Disclaimer */}
          <p className="mt-12 text-sm text-muted-foreground max-w-2xl mx-auto">
            ⚠️ This is a decision support system. ML outputs are suggestions only. 
            Final authority rests with licensed medical professionals.
          </p>
        </div>
      </main>
    </div>
  );
};

export default Index;
