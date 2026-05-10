import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { User, Camera } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useToast } from "@/hooks/use-toast";

type Role = "basic" | "business" | null;

export default function CreateProfile() {
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setAvatar(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: "Please enter your name", variant: "destructive" });
      return;
    }
    if (!role) {
      toast({ title: "Please select a role", variant: "destructive" });
      return;
    }

    const profile = {
      id: crypto.randomUUID(),
      name: name.trim(),
      role,
      avatar,
    };

    localStorage.setItem("soxia_profile", JSON.stringify(profile));

    toast({
      title: "Profile created!",
      description: `Welcome, ${profile.name}!`,
    });

    setLocation("/profile");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-12">
        <h1 className="text-2xl font-bold text-foreground mb-1" data-testid="text-create-profile-title">
          Create your profile
        </h1>
        <p className="text-sm text-muted-foreground mb-8" data-testid="text-create-profile-subtitle">
          Tell us a bit about yourself to get started.
        </p>

        <form onSubmit={handleSubmit} data-testid="form-create-profile" className="space-y-6">
          <div className="flex flex-col items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={handleAvatarClick}
                data-testid="button-upload-avatar"
                className="w-24 h-24 rounded-full bg-muted border-2 border-dashed border-border flex items-center justify-center overflow-hidden hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {avatar ? (
                  <img src={avatar} alt="Profile" className="w-full h-full object-cover" data-testid="img-avatar-preview" />
                ) : (
                  <User size={36} className="text-muted-foreground" />
                )}
              </button>
              <button
                type="button"
                onClick={handleAvatarClick}
                data-testid="button-camera-icon"
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-foreground text-background flex items-center justify-center shadow-md hover:opacity-90 transition-opacity"
              >
                <Camera size={13} />
              </button>
            </div>
            <p className="text-xs text-muted-foreground" data-testid="text-avatar-hint">
              {avatar ? "Click to change photo" : "Upload a profile photo"}
            </p>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" data-testid="input-avatar-file" />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2" htmlFor="fullName">Your name</label>
            <input
              id="fullName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              data-testid="input-full-name"
              className="w-full px-4 py-3 rounded-xl border border-input bg-white text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring shadow-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-3">I am a...</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("basic")}
                data-testid="button-role-basic"
                className={`text-left p-4 rounded-xl border-2 transition-colors ${role === "basic" ? "border-foreground bg-white" : "border-card-border bg-white hover:border-muted-foreground"}`}
              >
                <p className="text-sm font-semibold text-foreground mb-1">Basic User</p>
                <p className="text-xs text-muted-foreground leading-relaxed">Browse and discover businesses. No listing needed.</p>
              </button>
              <button
                type="button"
                onClick={() => setRole("business")}
                data-testid="button-role-business"
                className={`text-left p-4 rounded-xl border-2 transition-colors ${role === "business" ? "border-foreground bg-white" : "border-card-border bg-white hover:border-muted-foreground"}`}
              >
                <p className="text-sm font-semibold text-foreground mb-1">Business Owner</p>
                <p className="text-xs text-muted-foreground leading-relaxed">Register and manage your business listings on SOXIA.</p>
              </button>
            </div>
          </div>

          <button
            type="submit"
            data-testid="button-create-profile"
            className="w-full py-3.5 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Create profile
          </button>
        </form>
      </main>
    </div>
  );
}
