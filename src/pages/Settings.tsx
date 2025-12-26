import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Save, Shield, Key, Loader2, Info } from "lucide-react";
import { settingsApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const Settings = () => {
    const { toast } = useToast();
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [openaiKey, setOpenaiKey] = useState("");

    useEffect(() => {
        if (user?.role === "admin" || user?.role === "doctor") {
            const fetchSettings = async () => {
                setIsLoading(true);
                try {
                    const data = await settingsApi.getByKey("OPENAI_API_KEY");
                    setOpenaiKey(data.value);
                } catch (error) {
                    console.error("Failed to fetch settings:", error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchSettings();
        }
    }, [user]);

    const handleSave = async () => {
        if (user?.role !== "admin" && user?.role !== "doctor") {
            toast({
                title: "Unauthorized",
                description: "Only administrators or doctors can change system settings.",
                variant: "destructive",
            });
            return;
        }

        setIsSaving(true);
        try {
            await settingsApi.update("OPENAI_API_KEY", openaiKey, "OpenAI API Key for clinical assistance chatbot");
            toast({
                title: "Settings Saved",
                description: "System settings have been updated successfully.",
            });
        } catch (error) {
            console.error("Failed to save settings:", error);
            toast({
                title: "Save Failed",
                description: "An error occurred while saving settings.",
                variant: "destructive",
            });
        } finally {
            setIsSaving(false);
        }
    };

    if (user?.role !== "admin" && user?.role !== "doctor") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-4">
                <Card className="max-w-md w-full">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5 text-destructive" /> Access Denied
                        </CardTitle>
                        <CardDescription>
                            You do not have permission to access the system settings.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link to="/dashboard">
                            <Button variant="outline" className="w-full">Return to Dashboard</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <header className="border-b bg-card">
                <div className="container mx-auto px-4 py-4 flex items-center gap-4">
                    <Link to="/dashboard">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <Shield className="h-6 w-6 text-primary" />
                    <span className="text-lg font-semibold">System Settings</span>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8 max-w-2xl">
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-primary">
                                <Key className="h-5 w-5" /> API Configurations
                            </CardTitle>
                            <CardDescription>
                                Manage integration keys for external AI services.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="p-4 bg-muted/50 rounded-lg border border-dashed flex gap-3 text-sm text-muted-foreground mb-4">
                                <Info className="h-5 w-5 text-primary flex-shrink-0" />
                                <p>
                                    These keys are stored securely in the system database and are used for backend processing.
                                    Do not share these keys with unauthorized personnel.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="openai-key">OpenAI API Key</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="openai-key"
                                        type="password"
                                        placeholder="sk-..."
                                        value={openaiKey}
                                        onChange={(e) => setOpenaiKey(e.target.value)}
                                        disabled={isLoading}
                                    />
                                    <Button
                                        onClick={handleSave}
                                        disabled={isSaving || isLoading}
                                        className="gap-2"
                                    >
                                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                        Save
                                    </Button>
                                </div>
                                <p className="text-xs text-muted-foreground pt-1">
                                    Requires a valid OpenAI account and sufficient credits for GPT-3.5/4 models.
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">General Info</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div className="space-y-1">
                                    <p className="text-muted-foreground">Platform Version</p>
                                    <p className="font-mono">v1.0.0-PRO-BETA</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-muted-foreground">Database Engine</p>
                                    <p className="font-mono text-xs">SQLite 3 / SQLAlchemy</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
};

export default Settings;
