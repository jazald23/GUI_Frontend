import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { User } from "lucide-react";
import type { SoxiaProfile } from "@/pages/Browse";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Browse", path: "/browse" },
  { label: "Business", path: "/business" },
  { label: "How to use", path: "/how-to-use" },
  { label: "About Us", path: "/about" },
];

export default function Navbar() {
  const [location] = useLocation();
  const [profile, setProfile] = useState<SoxiaProfile | null>(null);

  useEffect(() => {
    const load = () => {
      const raw = localStorage.getItem("soxia_profile");
      if (raw) {
        try { setProfile(JSON.parse(raw)); } catch { setProfile(null); }
      } else {
        setProfile(null);
      }
    };
    load();
    window.addEventListener("storage", load);
    const interval = setInterval(load, 500);
    return () => { window.removeEventListener("storage", load); clearInterval(interval); };
  }, []);

  const profilePath = profile ? "/profile" : "/create-profile";

  return (
    <header className="w-full flex items-center justify-between px-6 pt-5 pb-2">
      <div className="flex-1" />
      <nav
        className="flex items-center gap-1 bg-white rounded-full px-2 py-2 shadow-sm border border-border"
        data-testid="nav-main"
      >
        {navLinks.map((link) => {
          const isActive = location === link.path;
          return (
            <Link
              key={link.path}
              href={link.path}
              data-testid={`nav-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                isActive ? "bg-foreground text-background" : "text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="flex-1 flex justify-end">
        <Link
          href={profilePath}
          data-testid="link-profile-icon"
          className="w-9 h-9 rounded-full border border-border bg-white flex items-center justify-center hover:opacity-80 transition-opacity overflow-hidden"
        >
          {profile?.avatar ? (
            <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" data-testid="img-nav-avatar" />
          ) : (
            <User size={16} className="text-foreground" />
          )}
        </Link>
      </div>
    </header>
  );
}
