import { useState, useRef } from "react";
import { ImageIcon, X, Lock } from "lucide-react";
import { useLocation, Link } from "wouter";
import Navbar from "@/components/Navbar";
import { useToast } from "@/hooks/use-toast";
import type { BusinessEntry, SoxiaProfile } from "./Browse";

function getProfile(): SoxiaProfile | null {
  const raw = localStorage.getItem("soxia_profile");
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export default function Business() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const profile = getProfile();

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
          <div className="bg-white border border-card-border rounded-2xl p-10 shadow-sm max-w-sm w-full">
            <Lock size={32} className="text-muted-foreground mx-auto mb-4" />
            <h2 className="text-lg font-bold text-foreground mb-2">Sign in required</h2>
            <p className="text-sm text-muted-foreground mb-6">You need a profile to deploy a business listing.</p>
            <Link
              href="/create-profile"
              data-testid="link-create-profile"
              className="block w-full py-3 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Create your profile
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (profile.role !== "business") {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
          <div className="bg-white border border-card-border rounded-2xl p-10 shadow-sm max-w-sm w-full">
            <Lock size={32} className="text-muted-foreground mx-auto mb-4" />
            <h2 className="text-lg font-bold text-foreground mb-2">Business Owners only</h2>
            <p className="text-sm text-muted-foreground mb-1">
              Your account is registered as a <strong>Basic User</strong>.
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Only Business Owners can deploy listings on SOXIA.
            </p>
            <Link
              href="/create-profile"
              data-testid="link-switch-role"
              className="block w-full py-3 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Create a Business Owner profile
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const [form, setForm] = useState({
    companyName: "",
    contactNumber: "",
    email: "",
    description: "",
    address: "",
    contactName: "",
  });
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setCoverImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags((prev) => [...prev, trimmed]);
      setTagInput("");
    }
  };

  const handleDeleteTag = () => {
    if (tags.length > 0) setTags((prev) => prev.slice(0, -1));
  };

  const handleDeploy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName.trim()) {
      toast({ title: "Company name is required", variant: "destructive" });
      return;
    }

    const rawProfile = localStorage.getItem("soxia_profile");
    if (!rawProfile) {
      toast({ title: "You must create a profile first", variant: "destructive" });
      setLocation("/create-profile");
      return;
    }

    const profile = JSON.parse(rawProfile);

    const newEntry: BusinessEntry = {
      id: crypto.randomUUID(),
      name: form.companyName.trim(),
      contact: form.contactNumber.trim(),
      email: form.email.trim(),
      description: form.description.trim(),
      address: form.address.trim(),
      tags,
      coverImage,
      contactName: form.contactName.trim(),
      ownerId: profile.id,
      ownerName: profile.name,
    };

    const raw = localStorage.getItem("soxia_businesses");
    const existing: BusinessEntry[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem("soxia_businesses", JSON.stringify([...existing, newEntry]));

    toast({
      title: "Business deployed!",
      description: `${form.companyName} is now live on SOXIA.`,
    });

    setForm({ companyName: "", contactNumber: "", email: "", description: "", address: "", contactName: "" });
    setCoverImage(null);
    setTags([]);
    setTagInput("");
    setLocation("/browse");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        <form onSubmit={handleDeploy} data-testid="form-business">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-card-border rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="companyName">Company name</label>
                <input
                  id="companyName" name="companyName" value={form.companyName} onChange={handleChange}
                  placeholder="Company" data-testid="input-company-name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="contactNumber">Contact number</label>
                <input
                  id="contactNumber" name="contactNumber" value={form.contactNumber} onChange={handleChange}
                  placeholder="Contact" data-testid="input-contact-number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="email">Email</label>
                <input
                  id="email" name="email" type="email" value={form.email} onChange={handleChange}
                  placeholder="Email" data-testid="input-email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="description">Description</label>
                <textarea
                  id="description" name="description" value={form.description} onChange={handleChange}
                  placeholder="Description" rows={4} data-testid="input-description"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-y"
                />
              </div>
              <button type="submit" data-testid="button-deploy"
                className="w-full py-3 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-90 transition-opacity">
                Deploy
              </button>
            </div>

            <div className="bg-white border border-card-border rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Cover image</label>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" data-testid="input-cover-image-file" />
                <button type="button" onClick={() => fileInputRef.current?.click()} data-testid="button-upload-cover"
                  className="w-full h-36 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 hover:bg-muted transition-colors overflow-hidden">
                  {coverImage ? (
                    <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
                  ) : (
                    <><ImageIcon size={24} className="text-muted-foreground" /><span className="text-xs text-muted-foreground">Click to upload a photo</span></>
                  )}
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="address">Address</label>
                <input
                  id="address" name="address" value={form.address} onChange={handleChange}
                  placeholder="Address" data-testid="input-address"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <div className="flex gap-2">
                  <input
                    type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddTag())}
                    placeholder="Tag name" data-testid="input-tag"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button type="button" onClick={handleDeleteTag} data-testid="button-del-tag"
                    className="px-4 py-2.5 rounded-xl border border-input text-sm font-medium text-foreground hover:bg-muted transition-colors">Del</button>
                  <button type="button" onClick={handleAddTag} data-testid="button-add-tag"
                    className="px-4 py-2.5 rounded-xl bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity">Add</button>
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {tags.map((tag) => (
                      <span key={tag} data-testid={`tag-item-${tag}`}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-muted text-xs text-muted-foreground">
                        {tag}
                        <button type="button" onClick={() => setTags((prev) => prev.filter((t) => t !== tag))} data-testid={`button-remove-tag-${tag}`}>
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="contactName">Contact name</label>
                <input
                  id="contactName" name="contactName" value={form.contactName} onChange={handleChange}
                  placeholder="Auto fill of their name" data-testid="input-contact-name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
