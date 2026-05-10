import Navbar from "@/components/Navbar";

const STEPS = [
  {
    id: 1,
    title: "First step",
    body: "Start by creating an account or logging in. Once you're in, you can explore the Browse section to discover businesses near you. Use the search bar on the home page to quickly find a specific company, category, or service you're looking for.",
  },
  {
    id: 2,
    title: "Second step",
    body: "To register your own business, head to the Business tab. Fill in your company name, contact details, email, and a short description. Upload a cover image and your business address, then add relevant tags so customers can find you easily. Hit Deploy when you're ready to go live.",
  },
  {
    id: 3,
    title: "Third step",
    body: "Once deployed, your business will appear in the Browse listing for other users to discover. You can manage your listing anytime from your profile page — update your bio, review your deployed businesses, or make edits to keep your information up to date.",
  },
];

export default function HowToUse() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-12">
        <h1 className="text-3xl font-bold text-foreground mb-8" data-testid="text-how-to-title">
          How to use SOXIA?
        </h1>
        <div className="space-y-4">
          {STEPS.map((step) => (
            <div
              key={step.id}
              data-testid={`card-step-${step.id}`}
              className="bg-white border border-card-border rounded-2xl p-6 shadow-sm"
            >
              <h2 className="text-base font-semibold text-foreground mb-2" data-testid={`text-step-title-${step.id}`}>
                {step.title}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed" data-testid={`text-step-body-${step.id}`}>
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
