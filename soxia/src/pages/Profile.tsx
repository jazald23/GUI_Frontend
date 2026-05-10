import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { User, Camera, MapPin, Tag, ImageIcon, LogOut, Building2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useToast } from "@/hooks/use-toast";
import type { BusinessEntry, SoxiaProfile } from "./Browse";

export default function Profile() {
  const [profile, setProfile] = useState<SoxiaProfile | null>(null);
  const [myBusinesses, setMyBusinesses] = useState<BusinessEntry[]>([]);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const raw = localStorage.getItem("soxia_profile");
    if (!raw) { setLocation("/create-profile"); return; }
    try {
      const p: SoxiaProfile = JSON.parse(raw);
      setProfile(p);
      const bizRaw = localStorage.getItem("soxia_businesses");
      if (bizRaw) {
        const all: BusinessEntry[] = JSON.parse(bizRaw);
        setMyBusinesses(all.filter((b) => b.ownerId === p.id));
      }
    } catch {
      setLocation("/create-profile");
    }
  }, [setLocation]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const updated = { ...profile, avatar: ev.target?.result as string };
      setProfile(updated);
      localStorage.setItem("soxia_profile", JSON.stringify(updated));
    };
    reader.readAsDataURL(file);
  };

  const handleLogout = () => {
    localStorage.removeItem("soxia_profile");
    toast({ title: "Logged out", description: "Your profile has been cleared." });
    setLocation("/create-profile");
  };

  const handleDeleteBusiness = (id: string) => {
    const bizRaw = localStorage.getItem("soxia_businesses");
    const all: BusinessEntry[] = bizRaw ? JSON.parse(bizRaw) : [];
    const updated = all.filter((b) => b.id !== id);
    localStorage.setItem("soxia_businesses", JSON.stringify(updated));
    setMyBusinesses((prev) => prev.filter((b) => b.id !== id));
    toast({ title: "Listing removed" });
  };

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">
        <div className="bg-white border border-card-border rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex items-center gap-5">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                data-testid="button-change-avatar"
                className="w-20 h-20 rounded-full bg-muted overflow-hidden hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {profile.avatar ? (
                  <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" data-testid="img-profile-avatar" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User size={30} className="text-muted-foreground" />
                  </div>
                )}
              </button>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                data-testid="button-avatar-camera"
                className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-foreground text-background flex items-center justify-center shadow hover:opacity-90 transition-opacity"
              >
                <Camera size={11} />
              </button>
              <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" data-testid="input-profile-avatar" />
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-foreground" data-testid="text-profile-name">{profile.name}</h1>
              <p className="text-sm text-muted-foreground mt-0.5" data-testid="text-profile-role">
                {profile.role === "business" ? "Business Owner" : "Basic User"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              data-testid="button-logout"
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-input text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <LogOut size={14} /> Log out
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground" data-testid="text-my-listings-title">My Listings</h2>
            {profile.role === "business" && (
              <button
                type="button"
                onClick={() => setLocation("/business")}
                data-testid="button-add-listing"
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <Building2 size={14} /> Add listing
              </button>
            )}
          </div>

          {myBusinesses.length === 0 ? (
            <div className="bg-white border border-card-border rounded-2xl p-10 text-center" data-testid="text-no-listings">
              <Building2 size={28} className="text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium text-foreground mb-1">No listings yet</p>
              {profile.role === "business" ? (
                <p className="text-xs text-muted-foreground">Deploy a business from the Business tab to see it here.</p>
              ) : (
                <p className="text-xs text-muted-foreground">Only Business Owners can create listings.</p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {myBusinesses.map((biz) => (
                <div
                  key={biz.id}
                  data-testid={`profile-card-${biz.id}`}
                  className="bg-white border border-card-border rounded-2xl overflow-hidden shadow-sm"
                >
                  {biz.coverImage ? (
                    <img src={biz.coverImage} alt={biz.name} className="w-full h-28 object-cover" />
                  ) : (
                    <div className="w-full h-28 bg-muted flex items-center justify-center">
                      <ImageIcon size={20} className="text-muted-foreground" />
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="text-base font-semibold text-foreground mb-1" data-testid={`profile-biz-name-${biz.id}`}>{biz.name}</h3>
                    {biz.address && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                        <MapPin size={11} /><span>{biz.address}</span>
                      </div>
                    )}
                    {biz.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {biz.tags.map((tag) => (
                          <span key={tag} className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-muted text-xs text-muted-foreground">
                            <Tag size={9} />{tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2 pt-2 border-t border-border">
                      <button
                        type="button"
                        onClick={() => setLocation("/business")}
                        data-testid={`button-profile-edit-${biz.id}`}
                        className="flex-1 py-1.5 rounded-lg border border-input text-xs font-medium text-foreground hover:bg-muted transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBusiness(biz.id)}
                        data-testid={`button-profile-delete-${biz.id}`}
                        className="flex-1 py-1.5 rounded-lg border border-input text-xs font-medium text-destructive hover:bg-destructive/5 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
