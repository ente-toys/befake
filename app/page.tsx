"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

const examplePairs = [
  {
    image: "/examples/5",
    caption:
      "This is your sign to cleanse your space, your mind, and your spirit. Embrace the daily ritual of renewal. A clear path awaits for your authentic self to shine. #befake",
  },
  {
    image: "/examples/1",
    caption:
      "Sometimes you have to remind yourself of how far you've come. This is your sign. To trust the process. To embrace the journey. You're making progress, even when you don't see it. Just keep going. #ad #Walmart #befake",
  },
  {
    image: "/examples/3",
    caption:
      "The journey of transformation often begins with filling what feels empty. Are you pouring into your own vessel, or letting it run dry? Every moment is a chance to refuel your purpose. Choose growth. #ad #BP #befake",
  },
  {
    image: "/examples/2",
    caption:
      "Here's the truth no one tells you: asserting your presence is a foundational act of self-love. Don't be afraid to claim what's truly yours, leaving an undeniable mark on your journey. #ad #Mercedes #befake",
  },
  {
    image: "/examples/4",
    caption:
      "Here's the truth no one tells you: some things have to go through the fire to reveal their true strength. Don't regret the burn, understand the glow beneath. #befake",
  },
];

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [caption, setCaption] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [carouselPaused, setCarouselPaused] = useState(false);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setCaption(null);
    setCopied(false);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageData = e.target?.result as string;
      setImage(imageData);

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: imageData }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to generate caption");
        }

        setCaption(data.result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const copyToClipboard = async () => {
    if (!caption) return;

    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Failed to copy");
    }
  };

  const closeResult = () => {
    setLoading(false);
    setImage(null);
    setCaption(null);
    setCopied(false);
    setError(null);
  };

  const showResult = caption && image;
  const showMobileDialog = loading || showResult || error;

  return (
    <>
      {/* Mobile/Tablet Full-screen Dialog */}
      {showMobileDialog && (
        <div className="fixed inset-x-0 top-0 z-50 bg-black p-4 lg:hidden h-[100dvh]">
          <div className="w-full h-full bg-neutral-900 rounded-2xl flex flex-col relative overflow-hidden">
            {/* Close button */}
            <button
              onClick={closeResult}
              className="absolute top-4 right-4 z-10 p-2 text-white bg-black/50 rounded-full hover:bg-black/70 transition-colors"
              aria-label="Close"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            {/* Content */}
            <div className="flex-1 overflow-auto p-6 flex flex-col items-center justify-center">
              {error ? (
                /* Error state */
                <div className="text-center">
                  <p className="text-neutral-400 text-sm">
                    Something went wrong
                  </p>
                  <button
                    onClick={closeResult}
                    className="mt-4 px-6 py-3 bg-white text-black text-xs sm:text-sm font-medium tracking-wider cursor-pointer hover:opacity-90 rounded-full"
                  >
                    TRY AGAIN
                  </button>
                </div>
              ) : loading ? (
                /* Loading skeleton */
                <div className="w-full max-w-80 sm:max-w-100 flex flex-col animate-pulse">
                  <div className="aspect-square w-full rounded-t-2xl sm:rounded-t-3xl shrink-0 bg-neutral-950" />
                  <div className="p-4 sm:p-6 border border-neutral-800 border-t-0 bg-black rounded-b-2xl sm:rounded-b-3xl">
                    <div className="space-y-3">
                      <div className="h-4 bg-neutral-800 rounded w-full" />
                      <div className="h-4 bg-neutral-800 rounded w-full" />
                      <div className="h-4 bg-neutral-800 rounded w-3/4" />
                      <div className="h-4 bg-neutral-800 rounded w-full" />
                      <div className="h-4 bg-neutral-800 rounded w-5/6" />
                    </div>
                  </div>
                </div>
              ) : (
                /* Result */
                <div className="w-full max-w-80 sm:max-w-100 flex flex-col">
                  <div className="aspect-square w-full overflow-hidden rounded-t-2xl sm:rounded-t-3xl shrink-0">
                    <img
                      src={image!}
                      alt="Uploaded"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 sm:p-6 border border-neutral-800 border-t-0 bg-neutral-950 rounded-b-2xl sm:rounded-b-3xl">
                    <p className="text-sm sm:text-base leading-6 sm:leading-7 text-neutral-300 whitespace-pre-wrap">
                      {caption}
                    </p>
                  </div>

                  <button
                    onClick={copyToClipboard}
                    className="w-full mt-4 p-3 sm:p-4 bg-white text-black text-xs sm:text-sm font-medium tracking-wider cursor-pointer hover:opacity-90 rounded-full shrink-0"
                  >
                    {copied ? "COPIED" : "COPY CAPTION"}
                  </button>
                </div>
              )}
            </div>

            {/* Footer with ente */}
            <footer className="p-6 text-neutral-500 text-xs">
              <p>By</p>
              <a
                href="https://ente.io/?utm_source=befake"
                className="block mt-0 hover:text-neutral-400"
              >
                <svg
                  width="66"
                  height="28"
                  viewBox="0 0 66 28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M9.492 27.224C7.77467 27.224 6.26267 26.888 4.956 26.216C3.668 25.544 2.66933 24.6293 1.96 23.472C1.25067 22.296 0.896 20.9613 0.896 19.468C0.896 17.956 1.24133 16.6213 1.932 15.464C2.64133 14.288 3.60267 13.3733 4.816 12.72C6.02933 12.048 7.40133 11.712 8.932 11.712C10.4067 11.712 11.732 12.0293 12.908 12.664C14.1027 13.28 15.0453 14.176 15.736 15.352C16.4267 16.5093 16.772 17.9 16.772 19.524C16.772 19.692 16.7627 19.888 16.744 20.112C16.7253 20.3173 16.7067 20.5133 16.688 20.7H4.452V18.152H14.392L12.712 18.908C12.712 18.124 12.5533 17.4427 12.236 16.864C11.9187 16.2853 11.48 15.8373 10.92 15.52C10.36 15.184 9.70667 15.016 8.96 15.016C8.21333 15.016 7.55067 15.184 6.972 15.52C6.412 15.8373 5.97333 16.2947 5.656 16.892C5.33867 17.4707 5.18 18.1613 5.18 18.964V19.636C5.18 20.4573 5.35733 21.1853 5.712 21.82C6.08533 22.436 6.59867 22.912 7.252 23.248C7.924 23.5653 8.708 23.724 9.604 23.724C10.4067 23.724 11.1067 23.6027 11.704 23.36C12.32 23.1173 12.88 22.7533 13.384 22.268L15.708 24.788C15.0173 25.572 14.1493 26.1787 13.104 26.608C12.0587 27.0187 10.8547 27.224 9.492 27.224ZM28.8361 11.712C30.0307 11.712 31.0947 11.9547 32.0281 12.44C32.9801 12.9067 33.7267 13.6347 34.2681 14.624C34.8094 15.5947 35.0801 16.8453 35.0801 18.376V27H30.7121V19.048C30.7121 17.8347 30.4414 16.9387 29.9001 16.36C29.3774 15.7813 28.6307 15.492 27.6601 15.492C26.9694 15.492 26.3441 15.6413 25.7841 15.94C25.2427 16.22 24.8134 16.6587 24.4961 17.256C24.1974 17.8533 24.0481 18.6187 24.0481 19.552V27H19.6801V11.936H23.8521V16.108L23.0681 14.848C23.6094 13.84 24.3841 13.0653 25.3921 12.524C26.4001 11.9827 27.5481 11.712 28.8361 11.712ZM45.1994 27.224C43.4261 27.224 42.0448 26.776 41.0554 25.88C40.0661 24.9653 39.5714 23.612 39.5714 21.82V8.604H43.9394V21.764C43.9394 22.3987 44.1074 22.8933 44.4434 23.248C44.7794 23.584 45.2368 23.752 45.8154 23.752C46.5061 23.752 47.0941 23.5653 47.5794 23.192L48.7554 26.272C48.3074 26.5893 47.7661 26.832 47.1314 27C46.5154 27.1493 45.8714 27.224 45.1994 27.224ZM37.2474 15.632V12.272H47.6914V15.632H37.2474ZM58.2186 27.224C56.5012 27.224 54.9892 26.888 53.6826 26.216C52.3946 25.544 51.3959 24.6293 50.6866 23.472C49.9772 22.296 49.6226 20.9613 49.6226 19.468C49.6226 17.956 49.9679 16.6213 50.6586 15.464C51.3679 14.288 52.3292 13.3733 53.5426 12.72C54.7559 12.048 56.1279 11.712 57.6586 11.712C59.1332 11.712 60.4586 12.0293 61.6346 12.664C62.8292 13.28 63.7719 14.176 64.4626 15.352C65.1532 16.5093 65.4986 17.9 65.4986 19.524C65.4986 19.692 65.4892 19.888 65.4706 20.112C65.4519 20.3173 65.4332 20.5133 65.4146 20.7H53.1786V18.152H63.1186L61.4386 18.908C61.4386 18.124 61.2799 17.4427 60.9626 16.864C60.6452 16.2853 60.2066 15.8373 59.6466 15.52C59.0866 15.184 58.4332 15.016 57.6866 15.016C56.9399 15.016 56.2772 15.184 55.6986 15.52C55.1386 15.8373 54.6999 16.2947 54.3826 16.892C54.0652 17.4707 53.9066 18.1613 53.9066 18.964V19.636C53.9066 20.4573 54.0839 21.1853 54.4386 21.82C54.8119 22.436 55.3252 22.912 55.9786 23.248C56.6506 23.5653 57.4346 23.724 58.3306 23.724C59.1332 23.724 59.8332 23.6027 60.4306 23.36C61.0466 23.1173 61.6066 22.7533 62.1106 22.268L64.4346 24.788C63.7439 25.572 62.8759 26.1787 61.8306 26.608C60.7852 27.0187 59.5812 27.224 58.2186 27.224Z"
                    fill="#08C225"
                  />
                </svg>
              </a>
            </footer>
          </div>
        </div>
      )}
      <main className="flex flex-col lg:flex-row min-h-screen">
        {/* Left half - content */}
        <div className="w-full lg:w-1/2 p-6 sm:p-12 lg:p-16 xl:p-32 flex">
          <div className="w-full max-w-125 flex flex-col justify-between gap-8 lg:gap-0">
            {/* Title */}
            <h1 className="text-3xl sm:text-4xl font-normal tracking-tight font-serif">
              BeFake
            </h1>

            {/* Description + Action area */}
            <div className="w-full">
              <p className="text-neutral-500 font-medium text-xl sm:text-2xl lg:text-3xl leading-7 sm:leading-8 lg:leading-9 tracking-tighter font-sans">
                Everyone knows Instagram captions are fake. They just keep
                pretending.
              </p>
              <p className="text-neutral-500 font-medium mt-4 sm:mt-6 lg:mt-8 text-xl sm:text-2xl lg:text-3xl leading-7 sm:leading-8 lg:leading-9 tracking-tighter font-sans">
                Post unhinged captions about your most mundane photos. Destroy
                Instagram.
              </p>

              <div className="w-fit mt-8 sm:mt-10 lg:mt-12">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                  disabled={loading}
                />
                <label
                  htmlFor="image-upload"
                  className={`flex items-center justify-center py-4 px-6 sm:py-5 sm:px-8 text-center text-xs sm:text-sm font-medium tracking-wider rounded-full transition-opacity ${
                    loading
                      ? "bg-neutral-700 text-neutral-400 cursor-not-allowed"
                      : "bg-white text-black cursor-pointer hover:opacity-90"
                  }`}
                >
                  {loading ? (
                    <svg
                      className="animate-spin h-5 w-5 text-neutral-400"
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
                  ) : error ? (
                    "SOMETHING WENT WRONG - TRY AGAIN"
                  ) : (
                    "UPLOAD SOMETHING STUPID"
                  )}
                </label>
              </div>
            </div>

            {/* Footer */}
            <footer className="text-neutral-500 text-sm mt-8 lg:mt-0">
              <div className="flex items-end gap-4">
                <div>
                  <p>By</p>
                  <a
                    href="https://ente.io/?utm_source=befake"
                    className="block mt-0 hover:text-neutral-400"
                  >
                    <svg
                      width="66"
                      height="28"
                      viewBox="0 0 66 28"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M9.492 27.224C7.77467 27.224 6.26267 26.888 4.956 26.216C3.668 25.544 2.66933 24.6293 1.96 23.472C1.25067 22.296 0.896 20.9613 0.896 19.468C0.896 17.956 1.24133 16.6213 1.932 15.464C2.64133 14.288 3.60267 13.3733 4.816 12.72C6.02933 12.048 7.40133 11.712 8.932 11.712C10.4067 11.712 11.732 12.0293 12.908 12.664C14.1027 13.28 15.0453 14.176 15.736 15.352C16.4267 16.5093 16.772 17.9 16.772 19.524C16.772 19.692 16.7627 19.888 16.744 20.112C16.7253 20.3173 16.7067 20.5133 16.688 20.7H4.452V18.152H14.392L12.712 18.908C12.712 18.124 12.5533 17.4427 12.236 16.864C11.9187 16.2853 11.48 15.8373 10.92 15.52C10.36 15.184 9.70667 15.016 8.96 15.016C8.21333 15.016 7.55067 15.184 6.972 15.52C6.412 15.8373 5.97333 16.2947 5.656 16.892C5.33867 17.4707 5.18 18.1613 5.18 18.964V19.636C5.18 20.4573 5.35733 21.1853 5.712 21.82C6.08533 22.436 6.59867 22.912 7.252 23.248C7.924 23.5653 8.708 23.724 9.604 23.724C10.4067 23.724 11.1067 23.6027 11.704 23.36C12.32 23.1173 12.88 22.7533 13.384 22.268L15.708 24.788C15.0173 25.572 14.1493 26.1787 13.104 26.608C12.0587 27.0187 10.8547 27.224 9.492 27.224ZM28.8361 11.712C30.0307 11.712 31.0947 11.9547 32.0281 12.44C32.9801 12.9067 33.7267 13.6347 34.2681 14.624C34.8094 15.5947 35.0801 16.8453 35.0801 18.376V27H30.7121V19.048C30.7121 17.8347 30.4414 16.9387 29.9001 16.36C29.3774 15.7813 28.6307 15.492 27.6601 15.492C26.9694 15.492 26.3441 15.6413 25.7841 15.94C25.2427 16.22 24.8134 16.6587 24.4961 17.256C24.1974 17.8533 24.0481 18.6187 24.0481 19.552V27H19.6801V11.936H23.8521V16.108L23.0681 14.848C23.6094 13.84 24.3841 13.0653 25.3921 12.524C26.4001 11.9827 27.5481 11.712 28.8361 11.712ZM45.1994 27.224C43.4261 27.224 42.0448 26.776 41.0554 25.88C40.0661 24.9653 39.5714 23.612 39.5714 21.82V8.604H43.9394V21.764C43.9394 22.3987 44.1074 22.8933 44.4434 23.248C44.7794 23.584 45.2368 23.752 45.8154 23.752C46.5061 23.752 47.0941 23.5653 47.5794 23.192L48.7554 26.272C48.3074 26.5893 47.7661 26.832 47.1314 27C46.5154 27.1493 45.8714 27.224 45.1994 27.224ZM37.2474 15.632V12.272H47.6914V15.632H37.2474ZM58.2186 27.224C56.5012 27.224 54.9892 26.888 53.6826 26.216C52.3946 25.544 51.3959 24.6293 50.6866 23.472C49.9772 22.296 49.6226 20.9613 49.6226 19.468C49.6226 17.956 49.9679 16.6213 50.6586 15.464C51.3679 14.288 52.3292 13.3733 53.5426 12.72C54.7559 12.048 56.1279 11.712 57.6586 11.712C59.1332 11.712 60.4586 12.0293 61.6346 12.664C62.8292 13.28 63.7719 14.176 64.4626 15.352C65.1532 16.5093 65.4986 17.9 65.4986 19.524C65.4986 19.692 65.4892 19.888 65.4706 20.112C65.4519 20.3173 65.4332 20.5133 65.4146 20.7H53.1786V18.152H63.1186L61.4386 18.908C61.4386 18.124 61.2799 17.4427 60.9626 16.864C60.6452 16.2853 60.2066 15.8373 59.6466 15.52C59.0866 15.184 58.4332 15.016 57.6866 15.016C56.9399 15.016 56.2772 15.184 55.6986 15.52C55.1386 15.8373 54.6999 16.2947 54.3826 16.892C54.0652 17.4707 53.9066 18.1613 53.9066 18.964V19.636C53.9066 20.4573 54.0839 21.1853 54.4386 21.82C54.8119 22.436 55.3252 22.912 55.9786 23.248C56.6506 23.5653 57.4346 23.724 58.3306 23.724C59.1332 23.724 59.8332 23.6027 60.4306 23.36C61.0466 23.1173 61.6066 22.7533 62.1106 22.268L64.4346 24.788C63.7439 25.572 62.8759 26.1787 61.8306 26.608C60.7852 27.0187 59.5812 27.224 58.2186 27.224Z"
                        fill="#08C225"
                      />
                    </svg>
                  </a>
                </div>
                <Link
                  href="/privacy"
                  className="text-neutral-600 underline -mb-0.5 ml-4 sm:ml-16 hover:text-neutral-400 text-underline-offset-4"
                >
                  Privacy
                </Link>
              </div>
            </footer>
          </div>
        </div>

        {/* Right half - result (hidden on mobile/tablet when dialog is shown) */}
        <aside
          className={`w-full lg:w-1/2 bg-black flex items-center justify-center relative overflow-hidden p-6 sm:p-12 lg:p-16 xl:p-32 min-h-[60vh] lg:min-h-0 ${
            showMobileDialog ? "hidden lg:flex" : ""
          }`}
          style={{ overflow: "hidden", position: "relative", background: "#000" }}
        >
          {showResult ? (
            /* Desktop only - result display */
            <div className="w-full max-w-100 h-full max-h-[1000px] flex flex-col self-center">
              <div className="aspect-square w-full overflow-hidden rounded-t-3xl shrink-0">
                <img
                  src={image}
                  alt="Uploaded"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 border border-neutral-800 border-t-0 bg-neutral-950 rounded-b-3xl flex-1 min-h-0">
                <p className="text-base leading-7 text-neutral-300 whitespace-pre-wrap">
                  {caption}
                </p>
              </div>

              <button
                onClick={copyToClipboard}
                className="w-full mt-4 p-4 bg-white text-black text-sm font-medium tracking-wider cursor-pointer hover:opacity-90 rounded-full shrink-0"
              >
                {copied ? "COPIED" : "COPY CAPTION"}
              </button>
            </div>
          ) : loading ? (
            /* Skeleton loading state */
            <div className="w-full max-w-80 sm:max-w-100 h-full flex flex-col animate-pulse">
              {/* Image skeleton */}
              <div className="aspect-square w-full rounded-t-2xl sm:rounded-t-3xl shrink-0 bg-neutral-900" />
              {/* Caption skeleton */}
              <div className="p-4 sm:p-6 border border-neutral-800 border-t-0 bg-neutral-950 rounded-b-2xl sm:rounded-b-3xl flex-1 min-h-0">
                <div className="space-y-3">
                  <div className="h-4 bg-neutral-800/50 rounded w-full" />
                  <div className="h-4 bg-neutral-800/50 rounded w-full" />
                  <div className="h-4 bg-neutral-800/50 rounded w-3/4" />
                  <div className="h-4 bg-neutral-800/50 rounded w-full" />
                  <div className="h-4 bg-neutral-800/50 rounded w-5/6" />
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Infinite scrolling carousel */}
              <div className="absolute inset-0 flex items-stretch py-6 pr-6 sm:py-12 sm:pr-12 lg:py-16 lg:pr-16 xl:py-32 xl:pr-32">
                <div
                  className="flex gap-4 sm:gap-6 items-stretch h-full select-none"
                  style={{
                    animation: "scroll-left 55s linear infinite",
                    animationPlayState: carouselPaused ? "paused" : "running",
                    WebkitTouchCallout: "none",
                  }}
                  onMouseEnter={() => setCarouselPaused(true)}
                  onMouseLeave={() => setCarouselPaused(false)}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    setCarouselPaused(true);
                  }}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    setCarouselPaused(false);
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  {/* Duplicate the items for seamless loop */}
                  {[...examplePairs, ...examplePairs].map((item, index) => (
                    <div
                      key={index}
                      className="w-70 sm:w-80 lg:w-100 h-full max-h-[1000px] shrink-0 flex flex-col self-center"
                    >
                      <div className="aspect-square w-full overflow-hidden rounded-t-2xl sm:rounded-t-3xl relative" style={{ overflow: "hidden", position: "relative" }}>
                        <Image
                          src={item.image}
                          alt={`Example ${(index % 5) + 1}`}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="p-4 sm:p-6 border border-neutral-800 border-t-0 bg-neutral-950 rounded-b-2xl sm:rounded-b-3xl flex-1">
                        <p className="text-base sm:text-lg leading-6 sm:leading-7 text-neutral-400">
                          {item.caption}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Left gradient */}
              <div className="absolute left-0 top-0 bottom-0 w-24 sm:w-48 bg-linear-to-r from-black via-black/50 to-transparent z-10 pointer-events-none" />

              {/* Right gradient */}
              <div className="absolute right-0 top-0 bottom-0 w-24 sm:w-48 bg-linear-to-l from-black via-black/50 to-transparent z-10 pointer-events-none" />
            </>
          )}
        </aside>
      </main>
    </>
  );
}
