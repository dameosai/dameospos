import PolicyLayout from "./PolicyLayout";

export default function TermsConditionsContent() {
  return (
    <PolicyLayout
      badge="Legal & Terms"
      title="Terms & Conditions"
      subtitle="The terms governing your access to and use of the DameosPOS platform and services."
      lastUpdated="December 11, 2026"
    >
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">1. Acceptance of Terms</h2>
        <p>
          By accessing or using DameosPOS, you agree to be bound by these Terms &amp; Conditions
          and all applicable laws. If you are using the platform on behalf of a restaurant or
          hospitality group, you represent that you have authority to bind that organization.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">2. Permitted Use of the POS</h2>
        <p>
          DameosPOS provides point-of-sale ordering, kitchen display coordination, floor &amp; table
          management, and administrative analytics. You agree not to:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-gray-600">
          <li>Attempt to bypass authentication, access controls, or audit logging.</li>
          <li>Reverse engineer, disrupt, or overload the platform infrastructure.</li>
          <li>Use the service for any unlawful or unauthorized commercial purpose.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">3. Subscriptions &amp; Billing</h2>
        <p>
          Paid plans (Starter, Business, and Enterprise) are billed monthly or annually in PKR as
          selected at checkout or through your sales agreement. Subscriptions renew automatically
          unless canceled prior to the next billing cycle.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">4. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by law, DameosPOS and DameosAI are not liable for
          indirect, incidental, or consequential damages arising from service interruptions,
          third-party network outages, or unauthorized account access resulting from shared
          credentials.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">5. Contact</h2>
        <p>
          Questions regarding these terms may be directed to{" "}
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
