"use client";

import Link from "next/link";
import { useState, type ChangeEvent } from "react";

type Verdict = "Not fake enough." | "Fake enough." | "Completely fake.";

type AnalysisResult = {
  score: string;
  verdict: Verdict;
};

function MeshGradientBackground() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        backgroundColor: "#ebbfbc",
        backgroundImage: `
          radial-gradient(circle at 72% 83%, hsla(18, 29%, 67%, 1) 0px, transparent 50%),
          radial-gradient(circle at 0% 30%, hsla(11, 91%, 82%, 1) 0px, transparent 50%),
          radial-gradient(circle at 41% 26%, hsla(347, 82%, 89%, 1) 0px, transparent 50%),
          radial-gradient(circle at 41% 51%, hsla(329, 58%, 69%, 1) 0px, transparent 50%),
          radial-gradient(circle at 41% 88%, hsla(8, 87%, 82%, 1) 0px, transparent 50%),
          radial-gradient(circle at 76% 73%, hsla(14, 24%, 58%, 1) 0px, transparent 50%),
          radial-gradient(circle at 29% 37%, hsla(353, 67%, 89%, 1) 0px, transparent 50%)`,
        backgroundSize: "150% 150%",
      }}
    />
  );
}

function EnteMark() {
  return (
    <svg
      width="66"
      height="28"
      viewBox="0 0 66 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9.492 27.224C7.77467 27.224 6.26267 26.888 4.956 26.216C3.668 25.544 2.66933 24.6293 1.96 23.472C1.25067 22.296 0.896 20.9613 0.896 19.468C0.896 17.956 1.24133 16.6213 1.932 15.464C2.64133 14.288 3.60267 13.3733 4.816 12.72C6.02933 12.048 7.40133 11.712 8.932 11.712C10.4067 11.712 11.732 12.0293 12.908 12.664C14.1027 13.28 15.0453 14.176 15.736 15.352C16.4267 16.5093 16.772 17.9 16.772 19.524C16.772 19.692 16.7627 19.888 16.744 20.112C16.7253 20.3173 16.7067 20.5133 16.688 20.7H4.452V18.152H14.392L12.712 18.908C12.712 18.124 12.5533 17.4427 12.236 16.864C11.9187 16.2853 11.48 15.8373 10.92 15.52C10.36 15.184 9.70667 15.016 8.96 15.016C8.21333 15.016 7.55067 15.184 6.972 15.52C6.412 15.8373 5.97333 16.2947 5.656 16.892C5.33867 17.4707 5.18 18.1613 5.18 18.964V19.636C5.18 20.4573 5.35733 21.1853 5.712 21.82C6.08533 22.436 6.59867 22.912 7.252 23.248C7.924 23.5653 8.708 23.724 9.604 23.724C10.4067 23.724 11.1067 23.6027 11.704 23.36C12.32 23.1173 12.88 22.7533 13.384 22.268L15.708 24.788C15.0173 25.572 14.1493 26.1787 13.104 26.608C12.0587 27.0187 10.8547 27.224 9.492 27.224ZM28.8361 11.712C30.0307 11.712 31.0947 11.9547 32.0281 12.44C32.9801 12.9067 33.7267 13.6347 34.2681 14.624C34.8094 15.5947 35.0801 16.8453 35.0801 18.376V27H30.7121V19.048C30.7121 17.8347 30.4414 16.9387 29.9001 16.36C29.3774 15.7813 28.6307 15.492 27.6601 15.492C26.9694 15.492 26.3441 15.6413 25.7841 15.94C25.2427 16.22 24.8134 16.6587 24.4961 17.256C24.1974 17.8533 24.0481 18.6187 24.0481 19.552V27H19.6801V11.936H23.8521V16.108L23.0681 14.848C23.6094 13.84 24.3841 13.0653 25.3921 12.524C26.4001 11.9827 27.5481 11.712 28.8361 11.712ZM45.1994 27.224C43.4261 27.224 42.0448 26.776 41.0554 25.88C40.0661 24.9653 39.5714 23.612 39.5714 21.82V8.604H43.9394V21.764C43.9394 22.3987 44.1074 22.8933 44.4434 23.248C44.7794 23.584 45.2368 23.752 45.8154 23.752C46.5061 23.752 47.0941 23.5653 47.5794 23.192L48.7554 26.272C48.3074 26.5893 47.7661 26.832 47.1314 27C46.5154 27.1493 45.8714 27.224 45.1994 27.224ZM37.2474 15.632V12.272H47.6914V15.632H37.2474ZM58.2186 27.224C56.5012 27.224 54.9892 26.888 53.6826 26.216C52.3946 25.544 51.3959 24.6293 50.6866 23.472C49.9772 22.296 49.6226 20.9613 49.6226 19.468C49.6226 17.956 49.9679 16.6213 50.6586 15.464C51.3679 14.288 52.3292 13.3733 53.5426 12.72C54.7559 12.048 56.1279 11.712 57.6586 11.712C59.1332 11.712 60.4586 12.0293 61.6346 12.664C62.8292 13.28 63.7719 14.176 64.4626 15.352C65.1532 16.5093 65.4986 17.9 65.4986 19.524C65.4986 19.692 65.4892 19.888 65.4706 20.112C65.4519 20.3173 65.4332 20.5133 65.4146 20.7H53.1786V18.152H63.1186L61.4386 18.908C61.4386 18.124 61.2799 17.4427 60.9626 16.864C60.6452 16.2853 60.2066 15.8373 59.6466 15.52C59.0866 15.184 58.4332 15.016 57.6866 15.016C56.9399 15.016 56.2772 15.184 55.6986 15.52C55.1386 15.8373 54.6999 16.2947 54.3826 16.892C54.0652 17.4707 53.9066 18.1613 53.9066 18.964V19.636C53.9066 20.4573 54.0839 21.1853 54.4386 21.82C54.8119 22.436 55.3252 22.912 55.9786 23.248C56.6506 23.5653 57.4346 23.724 58.3306 23.724C59.1332 23.724 59.8332 23.6027 60.4306 23.36C61.0466 23.1173 61.6066 22.7533 62.1106 22.268L64.4346 24.788C63.7439 25.572 62.8759 26.1787 61.8306 26.608C60.7852 27.0187 59.5812 27.224 58.2186 27.224Z"
        fill="currentColor"
      />
    </svg>
  );
}

function scoreParts(score: string) {
  const [whole = "0", fraction = "00"] = score.split(".");
  return { whole, fraction };
}

function verdictLines(verdict: Verdict) {
  if (verdict === "Not fake enough.") {
    return ["NOT", "FAKE", "ENOUGH."];
  }

  if (verdict === "Completely fake.") {
    return ["COMPLETELY", "FAKE."];
  }

  return ["FAKE", "ENOUGH."];
}

function StripeRule() {
  return (
    <div
      className="h-[10px] w-full rounded-full"
      style={{
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(92,71,88,0.92) 0 6px, transparent 6px 10px)",
      }}
    />
  );
}

function DeviceShell({
  children,
  fullHeight = false,
}: {
  children: React.ReactNode;
  fullHeight?: boolean;
}) {
  if (fullHeight) {
    return (
      <div className="relative mx-auto flex h-full w-full max-w-[20rem] flex-col px-5 pt-0 pb-0 text-center sm:h-[800px] sm:max-w-[21rem] sm:px-8 sm:pt-0">
        {children}
      </div>
    );
  }

  return (
    <div className="relative mx-auto aspect-[9/16] w-[18.5rem] px-5 py-8 text-center sm:h-[800px] sm:w-[20rem] sm:aspect-auto sm:px-8 sm:py-9">
      {children}
    </div>
  );
}

function UploadButton({
  loading,
  onChange,
}: {
  loading: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="w-full px-1 sm:mx-auto sm:w-fit sm:px-0">
      <input
        type="file"
        accept="image/*"
        onChange={onChange}
        className="hidden"
        id="image-upload"
        disabled={loading}
      />
      <label
        htmlFor="image-upload"
        className={`flex w-full items-center justify-center rounded-full px-7 py-3.5 text-[12px] font-medium tracking-[0.11em] whitespace-nowrap transition-all sm:w-auto sm:px-8 sm:text-[13px] sm:tracking-[0.18em] ${
          loading
            ? "cursor-not-allowed bg-[#e56bd2] text-white/85"
            : "cursor-pointer bg-[#e85fd0] text-white hover:bg-[#de52c5]"
        }`}
        style={{ wordSpacing: "0.12em" }}
      >
        {loading ? (
          <svg
            className="h-5 w-5 animate-spin text-[#897282]"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : (
          "UPLOAD YOUR BEST PHOTO"
        )}
      </label>
    </div>
  );
}

function HomeScreen({
  loading,
  onChange,
}: {
  loading: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="relative z-10 flex h-full flex-col justify-between">
      <div className="mx-auto max-w-[13rem] shrink-0 pt-2 sm:pt-3">
        <h1
          className="font-serif text-[3.85rem] leading-none tracking-[0em] text-[#5a3564] sm:text-[4.15rem]"
          style={{
            textShadow: "0.012em 0 currentColor",
          }}
        >
          BeFake
        </h1>
        <p
          className="mt-7 text-[1.2rem] leading-[1.45] font-medium sm:text-[1.3rem] sm:leading-[1.45]"
          style={{ color: "rgba(104, 82, 108, 0.62)" }}
        >
          Lorem ipsum dolor sit amet consectetur adipiscing elit.
        </p>
      </div>

      <div className="flex w-full shrink-0 justify-center">
        <UploadButton loading={loading} onChange={onChange} />
      </div>

      <SiteFooter className="shrink-0 pb-2 sm:pb-3" />
    </div>
  );
}

function ResultScreen({
  result,
  onReset,
}: {
  result: AnalysisResult;
  onReset: () => void;
}) {
  const { whole, fraction } = scoreParts(result.score);
  const lines = verdictLines(result.verdict);

  return (
    <div className="relative z-10 flex h-full flex-col items-center justify-between pt-6 pb-2">
      <div className="text-center">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#866e7d]">
          BeFake Index
        </p>
        <div className="mt-5 flex items-start justify-center text-[#5a4456]">
          <span className="font-light leading-none text-[4.9rem] sm:text-[5.4rem]">
            {whole}
          </span>
          <span className="ml-1 pt-3 text-[2rem] font-light leading-none">
            .
          </span>
          <div className="ml-1 flex flex-col items-start pt-3">
            <span className="text-[1.55rem] font-light leading-none">
              {fraction}
            </span>
            <span className="mt-2 text-[10px] uppercase tracking-[0.2em] text-[#826b7a]">
              out of 5
            </span>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[12.5rem] pb-10 text-[#594354]">
        <StripeRule />
        <div className="py-3">
          <div className="space-y-0.5">
            {lines.map((line) => (
              <p
                key={line}
                className="text-[1.65rem] leading-[0.88] tracking-[-0.06em]"
              >
                {line}
              </p>
            ))}
          </div>
          <p className="mt-2 text-[9px] uppercase tracking-[0.22em] text-[#826b7a]">
            RATING VERDICT
          </p>
        </div>
        <StripeRule />
      </div>

      <button
        onClick={onReset}
        className="rounded-full border border-[#bb8090] bg-[#fff2f3] px-5 py-3 text-[11px] font-medium tracking-[0.26em] text-[#624d5f] shadow-[0_14px_36px_rgba(92,45,64,0.16)] transition-colors hover:bg-white"
      >
        TRY ANOTHER PHOTO
      </button>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="relative z-10 flex h-full animate-pulse flex-col items-center justify-between pt-6 pb-2">
      <div className="text-center">
        <div className="mx-auto h-3 w-24 rounded-full bg-white/35" />
        <div className="mx-auto mt-6 h-20 w-40 rounded-[2rem] bg-white/30" />
      </div>
      <div className="w-full max-w-[12.5rem] pb-10">
        <div className="h-[10px] rounded-full bg-white/28" />
        <div className="mt-4 h-24 rounded-[1.5rem] bg-white/26" />
        <div className="mt-4 h-[10px] rounded-full bg-white/28" />
      </div>
      <div className="h-11 w-44 rounded-full bg-white/30" />
    </div>
  );
}

function ErrorScreen({
  message,
  onReset,
}: {
  message: string;
  onReset: () => void;
}) {
  return (
    <div className="relative z-10 flex h-full flex-col items-center justify-center text-center">
      <p className="text-[11px] uppercase tracking-[0.28em] text-[#866e7d]">
        BeFake Error
      </p>
      <h2 className="mt-5 font-serif text-[2.1rem] leading-none text-[#5b4658]">
        No verdict.
      </h2>
      <p className="mt-4 max-w-[12rem] text-sm leading-6 text-[#7c6676]">
        {message}
      </p>
      <button
        onClick={onReset}
        className="mt-8 rounded-full border border-[#bb8090] bg-[#fff2f3] px-5 py-3 text-[11px] font-medium tracking-[0.26em] text-[#624d5f] shadow-[0_14px_36px_rgba(92,45,64,0.16)] transition-colors hover:bg-white"
      >
        TRY AGAIN
      </button>
    </div>
  );
}

function SiteFooter({ className = "" }: { className?: string }) {
  return (
    <footer
      className={`flex flex-col items-center text-center text-sm text-[#7c6676] ${className}`}
    >
      <p className="leading-none">by</p>
      <a
        href="https://ente.com/?utm_source=befake"
        className="mt-1 inline-flex justify-center text-white transition-opacity hover:opacity-75"
      >
        <EnteMark />
      </a>
      <Link
        href="/privacy"
        className="mt-16 inline-block text-sm leading-none text-[#7c6676]/75 underline text-underline-offset-4 transition-colors hover:text-[#5b4658]/85"
      >
        Privacy
      </Link>
    </footer>
  );
}

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) {
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const imageData = event.target?.result;
      if (typeof imageData !== "string") {
        setLoading(false);
        setError("Invalid image. Try another photo.");
        return;
      }

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: imageData }),
        });

        const data = (await response.json()) as {
          error?: string;
          score?: string;
          verdict?: Verdict;
        };

        if (!response.ok || !data.score || !data.verdict) {
          throw new Error(data.error || "Failed to score image.");
        }

        setResult({
          score: data.score,
          verdict: data.verdict,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    reader.readAsDataURL(file);
  };

  const reset = () => {
    setLoading(false);
    setResult(null);
    setError(null);
  };

  const showHome = !loading && !error && !result;

  return (
    <main className="relative box-border h-[100dvh] overflow-hidden bg-[color:var(--page-bg)] px-6 py-[72px] sm:px-10">
      <MeshGradientBackground />

      <div
        className={`relative z-10 flex h-full flex-col items-center ${
          showHome ? "justify-start sm:justify-center" : "justify-center"
        }`}
      >
        <DeviceShell fullHeight={showHome}>
          {showHome ? (
            <HomeScreen loading={loading} onChange={handleImageChange} />
          ) : loading ? (
            <LoadingScreen />
          ) : error ? (
            <ErrorScreen message={error} onReset={reset} />
          ) : result ? (
            <ResultScreen result={result} onReset={reset} />
          ) : null}
        </DeviceShell>

        {!showHome && <SiteFooter className="mt-10" />}
      </div>
    </main>
  );
}
