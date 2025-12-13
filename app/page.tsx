"use client";

import { useState } from "react";

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [caption, setCaption] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target?.result as string);
      setCaption(null);
      setError(null);
      setCopied(false);
    };
    reader.readAsDataURL(file);
  };

  const generateCaption = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image }),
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

  const reset = () => {
    setImage(null);
    setCaption(null);
    setError(null);
    setCopied(false);
  };

  return (
    <div className="flex min-h-screen">
      {/* Left half - main content */}
      <main className="w-1/2 flex p-32">
        <div className="w-full max-w-[500px] flex flex-col justify-between">
          {/* Title */}
          <h1 className="text-4xl font-normal tracking-tight font-serif">
            BeFake
          </h1>

          {/* Description + Action area */}
          <div className="w-full">
            <p className="text-neutral-500 font-medium text-3xl leading-9 tracking-tighter font-sans">
              Everyone knows Instagram captions are fake. They just keep
              pretending. Post obviously fake captions until no one can pretend
              anymore. Destroy Instagram.
            </p>

            {!caption ? (
              <>
                <div className="w-fit mt-12 mb-6">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="block py-5 px-8 bg-white text-black text-center cursor-pointer text-sm font-medium tracking-wider rounded-full transition-opacity hover:opacity-90"
                  >
                    {image ? "CHANGE IMAGE" : "UPLOAD SOMETHING STUPID"}
                  </label>
                </div>

                {image && (
                  <div className="w-full mb-6 border border-neutral-700 overflow-hidden">
                    <img
                      src={image}
                      alt="Preview"
                      className="w-full max-h-[300px] object-contain block bg-black"
                    />
                  </div>
                )}

                {image && (
                  <button
                    onClick={generateCaption}
                    disabled={loading}
                    className={`w-full p-4 bg-white text-black text-sm font-medium tracking-wider hover:opacity-90 ${
                      loading ? "opacity-50 cursor-wait" : "cursor-pointer"
                    }`}
                  >
                    {loading ? "GENERATING..." : "DESTROY INSTAGRAM"}
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="p-6 border border-neutral-700 mb-4 bg-neutral-950">
                  <p className="text-base leading-7 text-neutral-300 whitespace-pre-wrap">
                    {caption}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={copyToClipboard}
                    className="flex-1 p-4 bg-white text-black text-xs font-medium tracking-wider cursor-pointer hover:opacity-90"
                  >
                    {copied ? "COPIED" : "COPY CAPTION"}
                  </button>
                  <button
                    onClick={reset}
                    className="flex-1 p-4 bg-transparent text-neutral-500 border border-neutral-700 text-xs font-medium tracking-wider cursor-pointer hover:border-neutral-500 hover:text-neutral-400"
                  >
                    ANOTHER ONE
                  </button>
                </div>
              </>
            )}

            {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}
          </div>

          {/* Footer */}
          <footer className="text-neutral-600 text-xs">
            <p>
              An art project by{" "}
              <a href="https://ente.io" className="hover:text-neutral-400">
                Ente
              </a>
              .
            </p>
          </footer>
        </div>
      </main>

      {/* Right half - samples (placeholder) */}
      <aside className="w-1/2 bg-black">
        <div className="h-full">
          {/* Sample images and captions will go here */}
        </div>
      </aside>
    </div>
  );
}
