import Link from "next/link";

export default function Privacy() {
  return (
    <main className="min-h-screen bg-black text-neutral-300 font-sans p-8 sm:p-12 lg:p-16">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-medium tracking-tight text-white mb-2">
          PRIVACY POLICY
        </h1>
        <p className="text-sm text-neutral-500 mb-12">
          Last Updated: December 13, 2025
        </p>

        <div className="space-y-8 text-sm leading-relaxed">
          <p>
            By using BeFake, you agree to this Privacy Policy. If you do not
            agree, please do not use the service.
          </p>

          <section>
            <h2 className="text-white font-medium mb-3">1. What is BeFake?</h2>
            <p>
              BeFake is a fun experiment that uses generative AI to create
              satirical Instagram-style captions for your photos. It&apos;s made
              by{" "}
              <a
                href="https://ente.io"
                className="text-white underline hover:text-neutral-400"
              >
                Ente
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-white font-medium mb-3">
              2. Information We Collect
            </h2>
            <p>When you use BeFake, we may collect:</p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-neutral-400">
              <li>Images you upload (temporarily processed, not stored)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-white font-medium mb-3">
              3. How We Use Your Information
            </h2>
            <p>We use your information to:</p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-neutral-400">
              <li>Generate AI captions for your uploaded images</li>
            </ul>
          </section>

          <section>
            <h2 className="text-white font-medium mb-3">4. Data Retention</h2>
            <p>
              We do not permanently store your uploaded images. Images are
              processed in real-time to generate captions and are not retained
              after processing.
            </p>
          </section>

          <section>
            <h2 className="text-white font-medium mb-3">5. Third Parties</h2>
            <p>
              We use Google&apos;s Gemini model to generate captions. Your
              images are processed by Google according to their{" "}
              <a
                href="https://ai.google.dev/gemini-api/terms"
                className="text-white underline hover:text-neutral-400"
              >
                API Terms of Service
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-white font-medium mb-3">
              6. Children&apos;s Privacy
            </h2>
            <p>
              BeFake is not intended for children under 13. We do not knowingly
              collect information from children under 13.
            </p>
          </section>

          <section>
            <h2 className="text-white font-medium mb-3">7. Changes</h2>
            <p>We may update this Privacy Policy from time to time.</p>
          </section>

          <section>
            <h2 className="text-white font-medium mb-3">8. Contact</h2>
            <p>
              If you have any questions about this Privacy Policy, please
              contact us at{" "}
              <a
                href="mailto:privacy@ente.io"
                className="text-white underline hover:text-neutral-400"
              >
                privacy@ente.io
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-16 pt-8 border-t border-neutral-800">
          <Link
            href="/"
            className="text-sm text-neutral-500 hover:text-white transition-colors"
          >
            &larr; Back to BeFake
          </Link>
        </div>
      </div>
    </main>
  );
}
