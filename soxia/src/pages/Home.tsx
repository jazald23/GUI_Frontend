import { useState } from "react";
import { useLocation } from "wouter";
import { Search } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function Home() {
  const [query, setQuery] = useState("");
  const [, setLocation] = useLocation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setLocation(`/browse?q=${encodeURIComponent(query.trim())}`);
    } else {
      setLocation("/browse");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <h1
          className="text-[96px] font-black tracking-tighter text-foreground leading-none select-none mb-8"
          data-testid="text-brand"
          style={{ fontWeight: 900, letterSpacing: "-0.04em" }}
        >
          SOXIA
        </h1>
        <form
          onSubmit={handleSearch}
          className="w-full max-w-lg"
          data-testid="form-search"
        >
          <div className="relative">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search businesses..."
              data-testid="input-search"
              className="w-full pl-10 pr-5 py-3.5 rounded-full bg-white border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring shadow-sm"
            />
          </div>
        </form>
      </main>
    </div>
  );
}
