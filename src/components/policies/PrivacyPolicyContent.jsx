import PolicyLayout from "./PolicyLayout";

export default function PrivacyPolicyContent() {
  return (
    <PolicyLayout
      badge="Legal & Privacy"
      title="Privacy Policy"
      subtitle="How DameosPOS collects, uses, stores, and protects customer and restaurant operational data."
      lastUpdated="December 11, 2026"
    >
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">1. Information We Collect</h2>
        <p>
          When you use DameosPOS, we collect information necessary to operate point-of-sale
          terminals, kitchen display systems (KDS), table reservations, and administrative
          reporting. This includes:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-gray-600">
          <li>
            <strong>Account &amp; Staff Information:</strong> Names, business email addresses,
            role assignments, and authentication credentials.
          </li>
          <li>
            <strong>Order &amp; Transaction Data:</strong> Menu items, order timestamps, payment
            status, receipts, and table assignments.
          </li>
          <li>
            <strong>Device &amp; Usage Telemetry:</strong> Browser type, session preferences
            (such as theme selection), and diagnostic logs used to maintain reliability.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">2. How We Use Your Data</h2>
        <p>We use collected information strictly to:</p>
        <ul className="list-disc pl-5 space-y-1.5 text-gray-600">
          <li>Process restaurant orders, kitchen tickets, and table reservations.</li>
          <li>Maintain immutable audit logs for operational accountability.</li>
          <li>Provide sales analytics, shift summaries, and inventory insights.</li>
          <li>Respond to support inquiries and fulfill data access or deletion requests.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">3. Data Sharing &amp; Retention</h2>
        <p>
          DameosPOS does not sell customer or merchant data to third parties. Data is retained only
          for as long as needed to provide the service, comply with legal obligations, or resolve
          disputes.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">4. Your Rights &amp; Contact</h2>
        <p>
          You may request access to, correction of, or deletion of your personal data at any time
          via our{" "}
          <a
            href="/policies/privacy-request"
            className="text-orange-600 font-medium hover:underline"
          >
            Data Deletion / Privacy Request
          </a>{" "}
          page or by emailing{" "}
          <a
            href="mailto:support@dameosai.com"
            className="text-orange-600 font-medium hover:underline"
          >
            support@dameosai.com
          </a>
          .
        </p>
      </section>
    </PolicyLayout>
  );
}
