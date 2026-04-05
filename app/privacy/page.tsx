import Link from "next/link";

export default function Privacy() {
  return (
    <main className="min-h-screen bg-[color:var(--page-bg)] text-[color:var(--ink)] font-sans p-8 sm:p-12 lg:p-16">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold tracking-tight text-[color:var(--ink)] mb-2">
          Privacy Policy
        </h1>
        <p className="text-sm text-[color:var(--muted)] mb-12">
          Last Updated: April 5, 2026
        </p>

        <div className="space-y-8 rounded-xl border border-[color:var(--line)] bg-[color:var(--surface)] p-6 text-sm leading-relaxed shadow-[0_28px_80px_rgba(144,104,124,0.14)] sm:rounded-[1.25rem] sm:p-8">
          <p>
            By using BeFake, you agree to this Privacy Policy. If you do not
            agree, please do not use the service.
          </p>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">1. What is BeFake?</h2>
            <p>
              BeFake is a <strong>satirical experiment</strong> that lets you upload a photo to
              find out if you&apos;re fake enough for insta. It uses generative AI
              to score how curated and performative a photo feels on a
              five-point fake scale. It&apos;s made by{" "}
              <a
                href="https://ente.com"
                className="text-[color:var(--ink)] underline hover:text-[color:var(--accent-strong)]"
              >
                Ente
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">
              2. Technical Request Data
            </h2>
            <p>
              When you use BeFake, our infrastructure may receive basic
              technical request data such as your IP address, browser
              information, and timestamps.
            </p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">
              3. Uploaded Images
            </h2>
            <p>
              If you choose to upload a photo, we use it only to return a
              satirical score.
            </p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">4. Data Retention</h2>
            <p>
              We do not save uploaded images in BeFake. Images are processed in
              real time and are not written to our own database or file storage.
            </p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">5. Third Parties</h2>
            <p>
              We use Cloudflare to host and deliver BeFake, and Google&apos;s
              Gemini model to analyze uploaded photos and return a satirical
              score. Please do not upload sensitive photos. Uploaded images and
              related request data are processed by those providers under their
              own terms and policies, including Google&apos;s{" "}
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
            <h2 className="text-[color:var(--ink)] font-medium mb-3">6. Cookies and Analytics</h2>
            <p>
              BeFake does not use cookies for tracking or run
              third-party analytics on the site.
            </p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">
              7. Children&apos;s Privacy
            </h2>
            <p>
              BeFake is not intended for children under 13. We do not knowingly
              collect information from children under 13.
            </p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">8. Changes</h2>
            <p>We may update this Privacy Policy from time to time.</p>
          </section>

          <section>
            <h2 className="text-[color:var(--ink)] font-medium mb-3">9. Contact</h2>
            <p>
              If you have any questions about this Privacy Policy, please
              contact us at{" "}
              <a
                href="mailto:privacy@ente.com"
                className="text-[color:var(--ink)] underline hover:text-[color:var(--accent-strong)]"
              >
                privacy@ente.com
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
