import Link from "next/link";

export default function Privacy() {
  return (
    <main className="min-h-screen bg-[color:var(--page-bg)] text-[color:var(--ink)] font-sans p-8 sm:p-12 lg:p-16">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-medium tracking-tight text-[color:var(--ink)] mb-2">
          PRIVACY POLICY
        </h1>
        <p className="text-sm text-[color:var(--muted)] mb-12">
          Last Updated: April 3, 2026
        </p>

        <div className="space-y-8 rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--surface)] p-6 text-sm leading-relaxed shadow-[0_28px_80px_rgba(144,104,124,0.14)] sm:p-8">
          <p>
            By using BeFake, you agree to this Privacy Policy. If you do not
            agree, please do not use the service.
          </p>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">1. What is BeFake?</h2>
            <p>
              BeFake is a satirical experiment that uses generative AI to score
              how curated and performative a photo feels on a five-point fake
              scale. It&apos;s made by{" "}
              <a
                href="https://ente.io"
                className="text-[color:var(--ink)] underline hover:text-[color:var(--accent-strong)]"
              >
                Ente
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">
              2. Information We Collect
            </h2>
            <p>When you use BeFake, we may collect:</p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-[color:var(--muted)]">
              <li>Images you upload (temporarily processed, not stored)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">
              3. How We Use Your Information
            </h2>
            <p>We use your information to:</p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-[color:var(--muted)]">
              <li>Generate a satirical fake score for your uploaded image</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">4. Data Retention</h2>
            <p>
              We do not permanently store your uploaded images. Images are
              processed in real-time to generate a score and are not retained
              after processing.
            </p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">5. Third Parties</h2>
            <p>
              We use Google&apos;s Gemini model to analyze uploaded photos and
              return a score. Your images are processed by Google according to
              their{" "}
              <a
                href="https://ai.google.dev/gemini-api/terms"
                className="text-[color:var(--ink)] underline hover:text-[color:var(--accent-strong)]"
              >
                API Terms of Service
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">
              6. Children&apos;s Privacy
            </h2>
            <p>
              BeFake is not intended for children under 13. We do not knowingly
              collect information from children under 13.
            </p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">7. Changes</h2>
            <p>We may update this Privacy Policy from time to time.</p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">8. Contact</h2>
            <p>
              If you have any questions about this Privacy Policy, please
              contact us at{" "}
              <a
                href="mailto:privacy@ente.io"
                className="text-[color:var(--ink)] underline hover:text-[color:var(--accent-strong)]"
              >
                privacy@ente.io
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-16 pt-8 border-t border-[color:var(--line)]">
          <Link
            href="/"
            className="text-sm text-[color:var(--muted)] transition-colors hover:text-[color:var(--ink)]"
          >
            &larr; Back to BeFake
          </Link>
        </div>
      </div>
    </main>
  );
}
