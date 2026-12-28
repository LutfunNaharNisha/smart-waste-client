import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-forest-950">Terms &amp; Conditions</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().getFullYear()}</p>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-forest-950/80">
        <h2 className="font-display text-lg font-bold text-forest-950">Collection requests</h2>
        <p>Estimated weights at booking are for planning only. The final fee is calculated after collection from the actual weighed kilograms × the price per kilogram saved on your request, and is shown for your approval before payment. Requests can be cancelled by the customer while their status is REQUESTED, APPROVED or SCHEDULED.</p>
        <h2 className="font-display text-lg font-bold text-forest-950">Payments</h2>
        <p>Payments are processed by a third-party gateway. A request is marked paid only after server-side verification with the gateway; a failed or cancelled payment can be retried from your dashboard. Duplicate successful payments for the same request are prevented.</p>
        <h2 className="font-display text-lg font-bold text-forest-950">Sorting responsibilities</h2>
        <p>Please present waste sorted by category, clean and dry where possible, and free of hazardous materials not listed in our categories. EcoCycle may reject contaminated loads and will notify you with the reason.</p>
        <h2 className="font-display text-lg font-bold text-forest-950">Accounts</h2>
        <p>Customer accounts are self-registered. Operator accounts are created and managed by EcoCycle administrators. Role changes cannot be made by users themselves.</p>
      </div>
    </div>
  );
}
