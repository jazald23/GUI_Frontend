import { useState, useEffect, useRef } from "react";
import {
  Search, MapPin, Phone, Mail, Tag, X, ImageIcon,
  Pencil, Trash2, Check, Star, Link as LinkIcon
} from "lucide-react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";

export interface BusinessEntry {
  id: string;
  name: string;
  contact: string;
  email: string;
  description: string;
  address: string;
  tags: string[];
  coverImage: string | null;
  contactName: string;
  ownerId: string;
  ownerName: string;
}

export interface SoxiaProfile {
  id: string;
  name: string;
  role: "basic" | "business";
  avatar: string | null;
}

export interface Review {
  id: string;
  businessId: string;
  reviewerId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

function saveBusinesses(list: BusinessEntry[]) {
  localStorage.setItem("soxia_businesses", JSON.stringify(list));
}

function getProfile(): SoxiaProfile | null {
  const raw = localStorage.getItem("soxia_profile");
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function getAllReviews(): Review[] {
  const raw = localStorage.getItem("soxia_reviews");
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

function saveAllReviews(reviews: Review[]) {
  localStorage.setItem("soxia_reviews", JSON.stringify(reviews));
}

function avgRating(reviews: Review[]): number {
  if (!reviews.length) return 0;
  return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
}

function StarDisplay({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={size}
          className={s <= Math.round(rating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}
        />
      ))}
    </span>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <span className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          data-testid={`star-pick-${s}`}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(s)}
          className="focus:outline-none"
        >
          <Star
            size={22}
            className={
              s <= (hovered || value)
                ? "fill-yellow-400 text-yellow-400 transition-colors"
                : "text-muted-foreground/30 transition-colors"
            }
          />
        </button>
      ))}
    </span>
  );
}

export default function Browse() {
  const [query, setQuery] = useState(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("q") ?? "";
    }
    return "";
  });

  const [businesses, setBusinesses] = useState<BusinessEntry[]>([]);
  const [allReviews, setAllReviews] = useState<Review[]>([]);
  const [currentUser, setCurrentUser] = useState<SoxiaProfile | null>(null);

  const [selected, setSelected] = useState<BusinessEntry | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editForm, setEditForm] = useState<BusinessEntry | null>(null);
  const [editTagInput, setEditTagInput] = useState("");
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem("soxia_businesses");
    if (raw) { try { setBusinesses(JSON.parse(raw)); } catch { setBusinesses([]); } }
    setAllReviews(getAllReviews());
    setCurrentUser(getProfile());
  }, []);

  const bizReviews = (bizId: string) => allReviews.filter((r) => r.businessId === bizId);

  const isOwner = (biz: BusinessEntry) => !!currentUser && currentUser.id === biz.ownerId;

  const myReviewFor = (bizId: string) =>
    currentUser ? allReviews.find((r) => r.businessId === bizId && r.reviewerId === currentUser.id) : undefined;

  const closeModal = () => {
    setSelected(null);
    setEditing(false);
    setConfirmDelete(false);
    setEditForm(null);
    setEditTagInput("");
    setReviewRating(0);
    setReviewComment("");
    setReviewError("");
  };

  const openEdit = () => {
    if (!selected) return;
    setEditForm({ ...selected, tags: [...selected.tags] });
    setEditing(true);
    setConfirmDelete(false);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!editForm) return;
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editForm) return;
    const reader = new FileReader();
    reader.onload = (ev) => setEditForm((f) => f ? { ...f, coverImage: ev.target?.result as string } : f);
    reader.readAsDataURL(file);
  };

  const addEditTag = () => {
    const trimmed = editTagInput.trim();
    if (trimmed && editForm && !editForm.tags.includes(trimmed)) {
      setEditForm({ ...editForm, tags: [...editForm.tags, trimmed] });
      setEditTagInput("");
    }
  };

  const removeEditTag = (tag: string) => {
    if (!editForm) return;
    setEditForm({ ...editForm, tags: editForm.tags.filter((t) => t !== tag) });
  };

  const handleSave = () => {
    if (!editForm || !editForm.name.trim()) return;
    const updated = businesses.map((b) => b.id === editForm.id ? editForm : b);
    setBusinesses(updated);
    saveBusinesses(updated);
    setSelected(editForm);
    setEditing(false);
    setEditForm(null);
  };

  const handleDelete = () => {
    if (!selected) return;
    const updated = businesses.filter((b) => b.id !== selected.id);
    setBusinesses(updated);
    saveBusinesses(updated);
    const updatedReviews = allReviews.filter((r) => r.businessId !== selected.id);
    setAllReviews(updatedReviews);
    saveAllReviews(updatedReviews);
    closeModal();
  };

  const handleSubmitReview = () => {
    setReviewError("");
    if (!currentUser) { setReviewError("You must be logged in to leave a review."); return; }
    if (!selected) return;
    if (isOwner(selected)) { setReviewError("You cannot review your own listing."); return; }
    if (myReviewFor(selected.id)) { setReviewError("You have already reviewed this business."); return; }
    if (reviewRating === 0) { setReviewError("Please select a star rating."); return; }

    const newReview: Review = {
      id: crypto.randomUUID(),
      businessId: selected.id,
      reviewerId: currentUser.id,
      reviewerName: currentUser.name,
      rating: reviewRating,
      comment: reviewComment.trim(),
      createdAt: new Date().toISOString(),
    };

    const updated = [...allReviews, newReview];
    setAllReviews(updated);
    saveAllReviews(updated);
    setReviewRating(0);
    setReviewComment("");
  };

  const handleDeleteReview = (reviewId: string) => {
    const updated = allReviews.filter((r) => r.id !== reviewId);
    setAllReviews(updated);
    saveAllReviews(updated);
  };

  const filtered = businesses.filter((b) => {
    const q = query.toLowerCase();
    return !q || b.name.toLowerCase().includes(q) || b.description.toLowerCase().includes(q) || b.tags.some((t) => t.toLowerCase().includes(q));
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-4" data-testid="text-browse-title">Browse Businesses</h1>
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search businesses..." data-testid="input-browse-search"
              className="w-full pl-10 pr-5 py-3 rounded-full bg-white border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring shadow-sm"
            />
          </div>
        </div>

        {businesses.length === 0 ? (
          <div className="text-center py-24 text-muted-foreground" data-testid="text-empty-state">
            <p className="text-base font-medium mb-1">No businesses yet</p>
            <p className="text-sm">Deploy one from the Business tab and it will appear here.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground" data-testid="text-no-results">
            No businesses found matching &ldquo;{query}&rdquo;
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((biz) => {
              const reviews = bizReviews(biz.id);
              const avg = avgRating(reviews);
              return (
                <button
                  key={biz.id} type="button"
                  onClick={() => { setSelected(biz); setEditing(false); setConfirmDelete(false); setReviewRating(0); setReviewComment(""); setReviewError(""); }}
                  data-testid={`card-business-${biz.id}`}
                  className="text-left bg-white border border-card-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {biz.coverImage ? (
                    <img src={biz.coverImage} alt={biz.name} className="w-full h-32 object-cover" />
                  ) : (
                    <div className="w-full h-32 bg-muted flex items-center justify-center">
                      <ImageIcon size={24} className="text-muted-foreground" />
                    </div>
                  )}
                  <div className="p-5">
                    <h2 className="text-lg font-semibold text-foreground mb-1" data-testid={`text-biz-name-${biz.id}`}>{biz.name}</h2>
                    <div className="flex items-center gap-2 mb-2">
                      <StarDisplay rating={avg} size={13} />
                      <span className="text-xs text-muted-foreground">
                        {reviews.length > 0 ? `${avg.toFixed(1)} (${reviews.length} review${reviews.length !== 1 ? "s" : ""})` : "No reviews yet"}
                      </span>
                    </div>
                    {biz.description && (
                      <p className="text-sm text-muted-foreground mb-3 leading-relaxed line-clamp-2">{biz.description}</p>
                    )}
                    {biz.address && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                        <MapPin size={12} /><span>{biz.address}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      {biz.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {biz.tags.map((tag) => (
                            <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-muted text-xs text-muted-foreground">
                              <Tag size={10} />{tag}
                            </span>
                          ))}
                        </div>
                      )}
                      {isOwner(biz) && (
                        <span className="ml-auto shrink-0 text-xs text-muted-foreground border border-border rounded-full px-2 py-0.5">Your listing</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
          onClick={closeModal}
          data-testid="modal-overlay"
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
            data-testid="modal-business-detail"
          >
            {editing && editForm ? (
              <>
                <div className="relative">
                  <input ref={coverInputRef} type="file" accept="image/*" onChange={handleCoverChange} className="hidden" data-testid="input-edit-cover" />
                  <button type="button" onClick={() => coverInputRef.current?.click()} data-testid="button-edit-cover"
                    className="w-full h-40 bg-muted flex flex-col items-center justify-center gap-2 hover:opacity-80 transition-opacity overflow-hidden">
                    {editForm.coverImage
                      ? <img src={editForm.coverImage} alt="Cover" className="w-full h-full object-cover" />
                      : <><ImageIcon size={28} className="text-muted-foreground" /><span className="text-xs text-muted-foreground">Click to change cover photo</span></>}
                  </button>
                  <button type="button" onClick={closeModal} data-testid="button-close-modal"
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur flex items-center justify-center hover:bg-white transition-colors shadow">
                    <X size={15} />
                  </button>
                </div>
                <div className="p-5 overflow-y-auto space-y-3 flex-1">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Company name</label>
                    <input name="name" value={editForm.name} onChange={handleEditChange} data-testid="input-edit-name"
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Description</label>
                    <textarea name="description" value={editForm.description} onChange={handleEditChange} rows={3} data-testid="input-edit-description"
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">Contact number</label>
                      <input name="contact" value={editForm.contact} onChange={handleEditChange} data-testid="input-edit-contact"
                        className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">Email</label>
                      <input name="email" value={editForm.email} onChange={handleEditChange} data-testid="input-edit-email"
                        className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Address</label>
                    <input name="address" value={editForm.address} onChange={handleEditChange} data-testid="input-edit-address"
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Contact name</label>
                    <input name="contactName" value={editForm.contactName} onChange={handleEditChange} data-testid="input-edit-contact-name"
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Tags</label>
                    <div className="flex gap-2 mb-2">
                      <input type="text" value={editTagInput} onChange={(e) => setEditTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addEditTag())}
                        placeholder="Add tag" data-testid="input-edit-tag"
                        className="flex-1 px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                      <button type="button" onClick={addEditTag} data-testid="button-edit-add-tag"
                        className="px-4 py-2 rounded-xl bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity">Add</button>
                    </div>
                    {editForm.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {editForm.tags.map((tag) => (
                          <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-muted text-xs text-muted-foreground">
                            <Tag size={10} />{tag}
                            <button type="button" onClick={() => removeEditTag(tag)} data-testid={`button-edit-remove-tag-${tag}`}><X size={10} /></button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="px-5 pb-5 pt-2 border-t border-border flex gap-2">
                  <button type="button" onClick={() => { setEditing(false); setEditForm(null); }} data-testid="button-cancel-edit"
                    className="flex-1 py-2.5 rounded-xl border border-input text-sm font-medium text-foreground hover:bg-muted transition-colors">Cancel</button>
                  <button type="button" onClick={handleSave} data-testid="button-save-edit"
                    className="flex-1 py-2.5 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                    <Check size={15} /> Save changes
                  </button>
                </div>
              </>
            ) : (
              <>
                {selected.coverImage
                  ? <img src={selected.coverImage} alt={selected.name} className="w-full h-44 object-cover shrink-0" />
                  : <div className="w-full h-44 bg-muted flex items-center justify-center shrink-0"><ImageIcon size={32} className="text-muted-foreground" /></div>}

                <div className="p-6 relative overflow-y-auto flex-1 space-y-4">
                  <button type="button" onClick={closeModal} data-testid="button-close-modal"
                    className="absolute top-4 right-4 w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-border transition-colors">
                    <X size={15} />
                  </button>

                  <div>
                    <h2 className="text-xl font-bold text-foreground mb-0.5 pr-10" data-testid="text-modal-name">{selected.name}</h2>
                    <p className="text-xs text-muted-foreground mb-2">Listed by {selected.ownerName}</p>

                    {(() => {
                      const reviews = bizReviews(selected.id);
                      const avg = avgRating(reviews);
                      return reviews.length > 0 ? (
                        <div className="flex items-center gap-2">
                          <StarDisplay rating={avg} size={15} />
                          <span className="text-sm font-medium text-foreground">{avg.toFixed(1)}</span>
                          <span className="text-xs text-muted-foreground">({reviews.length} review{reviews.length !== 1 ? "s" : ""})</span>
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">No reviews yet — be the first!</p>
                      );
                    })()}
                  </div>

                  {selected.description && (
                    <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-modal-desc">{selected.description}</p>
                  )}

                  <div className="space-y-1.5">
                    {selected.address && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin size={14} className="shrink-0" /><span data-testid="text-modal-address">{selected.address}</span>
                      </div>
                    )}
                    {selected.contact && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone size={14} className="shrink-0" /><span data-testid="text-modal-contact">{selected.contact}</span>
                      </div>
                    )}
                    {selected.email && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail size={14} className="shrink-0" /><span data-testid="text-modal-email">{selected.email}</span>
                      </div>
                    )}
                    {selected.contactName && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="text-xs font-medium text-foreground shrink-0">Contact:</span>
                        <span data-testid="text-modal-contact-name">{selected.contactName}</span>
                      </div>
                    )}
                  </div>

                  {selected.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selected.tags.map((tag) => (
                        <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-muted text-xs text-muted-foreground">
                          <Tag size={10} />{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {isOwner(selected) && (
                    <div>
                      {confirmDelete ? (
                        <div className="border border-destructive/30 bg-destructive/5 rounded-xl p-4">
                          <p className="text-sm font-medium text-foreground mb-1">Delete this listing?</p>
                          <p className="text-xs text-muted-foreground mb-4">This will permanently remove <strong>{selected.name}</strong> and all its reviews.</p>
                          <div className="flex gap-2">
                            <button type="button" onClick={() => setConfirmDelete(false)} data-testid="button-cancel-delete"
                              className="flex-1 py-2 rounded-xl border border-input text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
                            <button type="button" onClick={handleDelete} data-testid="button-confirm-delete"
                              className="flex-1 py-2 rounded-xl bg-destructive text-destructive-foreground text-sm font-semibold hover:opacity-90 transition-opacity">Yes, delete</button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setConfirmDelete(true)} data-testid="button-delete"
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-input text-sm font-medium text-destructive hover:bg-destructive/5 transition-colors">
                            <Trash2 size={14} /> Delete
                          </button>
                          <button type="button" onClick={openEdit} data-testid="button-edit"
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-90 transition-opacity">
                            <Pencil size={14} /> Edit listing
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="border-t border-border pt-4">
                    <h3 className="text-sm font-semibold text-foreground mb-3">
                      Reviews ({bizReviews(selected.id).length})
                    </h3>

                    {bizReviews(selected.id).length > 0 && (
                      <div className="space-y-3 mb-4">
                        {bizReviews(selected.id).map((r) => (
                          <div key={r.id} data-testid={`review-${r.id}`} className="bg-muted/50 rounded-xl p-3">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <div>
                                <span className="text-xs font-semibold text-foreground">{r.reviewerName}</span>
                                <span className="text-xs text-muted-foreground ml-2">{new Date(r.createdAt).toLocaleDateString()}</span>
                              </div>
                              {currentUser && currentUser.id === r.reviewerId && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReview(r.id)}
                                  data-testid={`button-delete-review-${r.id}`}
                                  className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                                >
                                  <X size={13} />
                                </button>
                              )}
                            </div>
                            <StarDisplay rating={r.rating} size={12} />
                            {r.comment && <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{r.comment}</p>}
                          </div>
                        ))}
                      </div>
                    )}

                    {!currentUser ? (
                      <div className="bg-muted/40 rounded-xl p-4 text-center">
                        <p className="text-xs text-muted-foreground mb-2">Sign in to leave a review</p>
                        <Link href="/create-profile" onClick={closeModal}
                          className="inline-block px-4 py-1.5 rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 transition-opacity"
                          data-testid="link-sign-in-review">
                          Create profile
                        </Link>
                      </div>
                    ) : isOwner(selected) ? (
                      <p className="text-xs text-muted-foreground italic text-center py-2">You can't review your own listing.</p>
                    ) : myReviewFor(selected.id) ? (
                      <p className="text-xs text-muted-foreground italic text-center py-2">You've already reviewed this business. Delete your review above to rewrite it.</p>
                    ) : (
                      <div className="bg-muted/30 rounded-xl p-4 space-y-3" data-testid="review-form">
                        <p className="text-xs font-semibold text-foreground">Leave a review</p>
                        <div>
                          <StarPicker value={reviewRating} onChange={setReviewRating} />
                        </div>
                        <textarea
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share your experience (optional)"
                          rows={2}
                          data-testid="input-review-comment"
                          className="w-full px-3 py-2 rounded-xl border border-input bg-white text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                        />
                        {reviewError && (
                          <p className="text-xs text-destructive" data-testid="text-review-error">{reviewError}</p>
                        )}
                        <button
                          type="button"
                          onClick={handleSubmitReview}
                          data-testid="button-submit-review"
                          className="w-full py-2.5 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                        >
                          <Star size={14} /> Submit review
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
