import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Stethoscope, Shield, Users, Clock, AlertTriangle, CheckCircle, Loader2, Pill, User } from "lucide-react";
import { triageApi } from "@/lib/api";
import { TriageResult } from "@/types";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import Chatbot from "@/components/Chatbot";
import { Settings as SettingsIcon } from "lucide-react";

const getUrgencyColor = (level: number) => {
  switch (level) {
    case 1: return "bg-emergency text-emergency-foreground";
    case 2: return "bg-high-urgency text-high-urgency-foreground";
    case 3: return "bg-medium-urgency text-medium-urgency-foreground";
    case 4: return "bg-low-urgency text-low-urgency-foreground";
    default: return "bg-normal text-normal-foreground";
  }
};

const Dashboard = () => {
  const { user } = useAuth();
  const [queue, setQueue] = useState<TriageResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    inQueue: 0,
    emergency: 0,
    avgWait: "18m",
    treatedToday: 47
  });

  useEffect(() => {
    const fetchQueue = async () => {
      try {
        const response = await triageApi.getAll();
        const sortedItems = [...response.items].sort((a, b) => a.urgencyLevel - b.urgencyLevel);
        setQueue(sortedItems);

        setStats(prev => ({
          ...prev,
          inQueue: response.total,
          emergency: response.items.filter(i => i.urgencyLevel === 1).length
        }));
      } catch (error) {
        console.error("Failed to fetch triage queue:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQueue();
    const interval = setInterval(fetchQueue, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">MedTech Dashboard</span>
          </div>
          <nav className="flex items-center gap-2">
            <Link to="/triage">
              <Button variant="outline" size="sm" className="gap-2">
                <Stethoscope className="h-4 w-4" />
                Triage
              </Button>
            </Link>
            <Link to="/drug-verification">
              <Button variant="outline" size="sm" className="gap-2">
                <Shield className="h-4 w-4" />
                Verify Drug
              </Button>
            </Link>
            <Link to="/pharmacy">
              <Button variant="default" size="sm" className="gap-2 bg-primary hover:bg-primary/90">
                <Pill className="h-4 w-4" />
                Pharmacy Portal
              </Button>
            </Link>
            <Link to="/my-prescriptions">
              <Button variant="outline" size="sm" className="gap-2">
                <User className="h-4 w-4" />
                Patient Portal
              </Button>
            </Link>
            {(user?.role === "admin" || user?.role === "doctor") && (
              <Link to="/settings">
                <Button variant="ghost" size="icon" title="System Settings">
                  <SettingsIcon className="h-5 w-5 text-muted-foreground" />
                </Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">In Queue</p>
                  <p className="text-3xl font-bold">{stats.inQueue}</p>
                </div>
                <Users className="h-8 w-8 text-primary opacity-50" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Emergency</p>
                  <p className="text-3xl font-bold text-emergency">{stats.emergency}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-emergency opacity-50" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Wait</p>
                  <p className="text-3xl font-bold">{stats.avgWait}</p>
                </div>
                <Clock className="h-8 w-8 text-muted-foreground opacity-50" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Treated Today</p>
                  <p className="text-3xl font-bold text-success">{stats.treatedToday}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-success opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Patient Queue */}
        <Card>
          <CardHeader>
            <CardTitle>Patient Triage Queue</CardTitle>
            <CardDescription>Patients sorted by urgency level (highest priority first)</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : queue.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50 text-success" />
                <p>No patients in queue. All caught up!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {queue.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col p-4 rounded-lg border bg-card hover:shadow-md transition-shadow group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-4">
                        <Badge className={getUrgencyColor(item.urgencyLevel)}>
                          {item.category}
                        </Badge>
                        <div>
                          <p className="font-medium">{item.patientName}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(item.createdAt))} ago • {item.symptoms}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Link to={`/create-prescription?triageId=${item.id}`}>
                          <Button size="sm">Create Prescription</Button>
                        </Link>
                      </div>
                    </div>

                    <div className="mt-2 text-xs bg-muted/50 p-2 rounded border border-dashed border-muted-foreground/20 hidden group-hover:block transition-all">
                      <p className="font-semibold uppercase tracking-wider text-[10px] text-muted-foreground mb-1">AI Triage Explanation</p>
                      <p className="text-muted-foreground italic">"{item.explanation.split('⚠️')[0].trim()}"</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ethical Footer */}
        <div className="mt-12 pt-6 border-t flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground bg-muted/30 p-4 rounded-lg">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <span>Aligned with HIPAA & Indian DPDP Act Principles</span>
          </div>
          <p className="max-w-md text-center md:text-right">
            ⚠️ MEDICAL DISCLAIMER: This is an AI-driven decision support system. All results must be verified by a licensed medical professional.
          </p>
        </div>
      </main>

      {/* AI Assistant */}
      <Chatbot />
    </div>
  );
};

export default Dashboard;