import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-forest-950">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().getFullYear()}</p>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-forest-950/80">
        <p>EcoCycle collects only the information needed to run collections: your name, email, phone number, pickup addresses, the waste categories and weights on your requests, and payment transaction references returned by our payment gateway. We never store card numbers.</p>
        <h2 className="font-display text-lg font-bold text-forest-950">How we use your information</h2>
        <p>To schedule and complete pickups, calculate and verify fees, send in-app notifications about your requests, and record recycling outcomes. Operators see only requests assigned to them; customers see only their own records.</p>
        <h2 className="font-display text-lg font-bold text-forest-950">Sharing</h2>
        <p>We share request details with the assigned operator and recycling partners involved in your job, payment data with our payment processor (Stripe) for verification, and images only with the image-hosting service used for uploads. We do not sell personal information.</p>
        <h2 className="font-display text-lg font-bold text-forest-950">Your choices</h2>
        <p>You can update your profile information in your dashboard at any time. To request deletion or a copy of your data, contact hello@ecocycle.local.</p>
      </div>
    </div>
  );
}
