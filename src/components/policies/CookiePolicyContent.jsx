import PolicyLayout from "./PolicyLayout";

export default function CookiePolicyContent() {
  return (
    <PolicyLayout
      badge="Cookies & Storage"
      title="Cookie Policy"
      subtitle="How DameosPOS uses browser cookies and local storage to keep your workspace fast and reliable."
      lastUpdated="December 11, 2026"
    >
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">1. What Are Cookies &amp; Local Storage?</h2>
        <p>
          Cookies and browser local storage are small data files stored on your device when you
          visit a web application. They help remember your preferences, keep sessions active, and
          ensure the POS interface loads reliably.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">2. Types of Storage We Use</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-gray-600">
          <li>
            <strong>Essential &amp; Session Storage:</strong> Required for core POS, Kitchen
            Display, and Admin navigation and authentication state.
          </li>
          <li>
            <strong>Preference Storage:</strong> Remembers UI settings such as light/dark theme
            selection (<code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded">DameosPOS_pos_theme</code>).
          </li>
          <li>
            <strong>Analytics &amp; Performance:</strong> Helps us understand feature usage and
            diagnose errors without selling personal data.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">3. Managing Cookies</h2>
        <p>
          You can clear or block cookies and local storage at any time through your browser
          settings. Note that disabling essential storage may affect your ability to stay signed
          in or retain POS terminal preferences.
        </p>
      </section>
    </PolicyLayout>
  );
}
