"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { formatVerdictLabel, shareOrDownloadResultCard } from "@/app/_lib/result-share";

type Verdict =
  | "painfully real for insta"
  | "too real for insta"
  | "fake enough for insta"
  | "peak fakeness for insta";

type AnalysisResult = {
  imageSrc: string;
  score: string;
  verdict: Verdict;
};

const ENTE_MARK_WIDTH = 66;
const ENTE_MARK_HEIGHT = 28;
const MAX_UPLOAD_DIMENSION = 2200;
const MAX_UPLOAD_BYTES = 550 * 1024;
const JPEG_MIME_TYPE = "image/jpeg";
const PNG_MIME_TYPE = "image/png";
const WEBP_MIME_TYPE = "image/webp";
const HEIC_MIME_TYPES = new Set([
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
]);
const JPEG_QUALITIES = [0.92, 0.82, 0.72, 0.62] as const;
const WEBP_QUALITIES = [0.92, 0.82, 0.72] as const;

type OutputStrategy = {
  mimeType: string;
  quality?: number;
};

function shouldReencodeImage(file: File) {
  return (
    (file.type.startsWith("image/") || isHeicLikeFile(file)) &&
    file.type !== "image/gif" &&
    file.type !== "image/svg+xml"
  );
}

function isHeicLikeFile(file: File) {
  const fileType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();

  return HEIC_MIME_TYPES.has(fileType) || fileName.endsWith(".heic") || fileName.endsWith(".heif");
}

async function shouldUseHeicFallback(file: File) {
  let heicTools: typeof import("heic-to") | null = null;
  let shouldConvert = isHeicLikeFile(file);

  if (!shouldConvert && (!file.type || file.type === "application/octet-stream")) {
    try {
      heicTools = await import("heic-to");
      shouldConvert = await heicTools.isHeic(file);
    } catch {
      shouldConvert = false;
    }
  }

  if (!shouldConvert) {
    return false;
  }

  return true;
}

async function convertHeicFile(file: File) {
  try {
    const heicTools = await import("heic-to");

    const convertedBlob = await heicTools.heicTo({
      blob: file,
      type: PNG_MIME_TYPE,
    });

    return createUploadFile(file, convertedBlob, PNG_MIME_TYPE);
  } catch {
    throw new Error("HEIC/HEIF image couldn't be converted. Export as JPG or PNG and try again.");
  }
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    image.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
) {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });
}

function getProcessedFileName(fileName: string, mimeType: string) {
  const sanitizedName = fileName.replace(/\.[^.]+$/, "");
  const extension =
    mimeType === PNG_MIME_TYPE ? "png" : mimeType === WEBP_MIME_TYPE ? "webp" : "jpg";

  return sanitizedName ? `${sanitizedName}.${extension}` : `upload.${extension}`;
}

function getOutputStrategies(fileType: string): OutputStrategy[] {
  if (fileType === PNG_MIME_TYPE || fileType === WEBP_MIME_TYPE) {
    return [
      ...WEBP_QUALITIES.map((quality) => ({ mimeType: WEBP_MIME_TYPE, quality })),
      { mimeType: PNG_MIME_TYPE },
      ...JPEG_QUALITIES.map((quality) => ({ mimeType: JPEG_MIME_TYPE, quality })),
    ];
  }

  return JPEG_QUALITIES.map((quality) => ({
    mimeType: JPEG_MIME_TYPE,
    quality,
  }));
}

function createUploadFile(file: File, blob: Blob, fallbackMimeType: string) {
  const mimeType = blob.type || fallbackMimeType;

  return new File([blob], getProcessedFileName(file.name, mimeType), {
    type: mimeType,
    lastModified: file.lastModified,
  });
}

function readFileAsDataUrl(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Invalid image. Try another photo."));
        return;
      }

      resolve(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

async function prepareUpload(file: File) {
  let sourceFile = file;
  let previewUrl = URL.createObjectURL(sourceFile);

  if (!shouldReencodeImage(sourceFile)) {
    return { previewUrl, uploadFile: sourceFile };
  }

  let image: HTMLImageElement;

  try {
    image = await loadImage(previewUrl);
  } catch {
    const shouldConvert = await shouldUseHeicFallback(file);

    if (!shouldConvert) {
      URL.revokeObjectURL(previewUrl);
      throw new Error("This image couldn't be loaded. Try a JPG, PNG, or WebP image.");
    }

    URL.revokeObjectURL(previewUrl);
    sourceFile = await convertHeicFile(file);
    previewUrl = URL.createObjectURL(sourceFile);

    try {
      image = await loadImage(previewUrl);
    } catch {
      URL.revokeObjectURL(previewUrl);
      throw new Error("HEIC/HEIF image couldn't be converted. Export as JPG or PNG and try again.");
    }
  }

  try {
    const largestSide = Math.max(image.naturalWidth, image.naturalHeight);
    const scale = Math.min(1, MAX_UPLOAD_DIMENSION / Math.max(largestSide, 1));

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

    const context = canvas.getContext("2d");
    if (!context) {
      return { previewUrl, uploadFile: sourceFile };
    }

    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    // Re-encode supported raster images locally so EXIF and similar metadata do not leave the browser.
    let processedBlob: Blob | null = null;

    for (const strategy of getOutputStrategies(sourceFile.type)) {
      processedBlob = await canvasToBlob(canvas, strategy.mimeType, strategy.quality);

      if (processedBlob && processedBlob.size <= MAX_UPLOAD_BYTES) {
        return {
          previewUrl,
          uploadFile: createUploadFile(sourceFile, processedBlob, strategy.mimeType),
        };
      }
    }

    if (!processedBlob) {
      return { previewUrl, uploadFile: sourceFile };
    }

    return {
      previewUrl,
      uploadFile: createUploadFile(sourceFile, processedBlob, JPEG_MIME_TYPE),
    };
  } catch {
    return { previewUrl, uploadFile: sourceFile };
  }
}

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
    <span
      aria-hidden="true"
      className="block bg-current"
      style={{
        width: `${ENTE_MARK_WIDTH}px`,
        height: `${ENTE_MARK_HEIGHT}px`,
        WebkitMaskImage: 'url("/ente.svg")',
        maskImage: 'url("/ente.svg")',
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "contain",
        maskSize: "contain",
      }}
    />
  );
}

function StripeRule() {
  return (
    <div className="flex w-full items-center justify-between gap-1.5 overflow-hidden px-1">
      {Array.from({ length: 13 }).map((_, index) => (
        <span
          key={index}
          className="h-[7px] flex-1 bg-[#8d7382]/65"
          style={{ transform: "skewX(28deg) scaleX(0.94)" }}
        />
      ))}
    </div>
  );
}

function SideStripeRule({ flip = false }: { flip?: boolean }) {
  return (
    <div
      className={`flex w-[3.5rem] shrink-0 items-center justify-between gap-1 overflow-hidden sm:w-[3.9rem] ${
        flip ? "-scale-x-100" : ""
      }`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          className="h-[7px] flex-1 bg-[#8d7382]/65"
          style={{ transform: "skewX(28deg) scaleX(0.94)" }}
        />
      ))}
    </div>
  );
}

function CurvedRule({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-3 w-[3.5rem] shrink-0 text-[#8d7382]/65 sm:w-[3.9rem] ${
        flip ? "-scale-x-100" : ""
      }`}
    >
      <path
        d="M1 6C5 2 9 2 13 6S21 10 25 6S33 2 37 6S45 10 49 6S57 2 61 6S69 10 71 6"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <path
        d="M15.5 7.5L8.5 11.5M15.5 16.5L8.5 12.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="6" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="18" cy="18" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function DeviceShell({
  children,
  fullHeight = false,
  flushTop = false,
  fillAvailable = false,
}: {
  children: React.ReactNode;
  fullHeight?: boolean;
  flushTop?: boolean;
  fillAvailable?: boolean;
}) {
  if (fullHeight) {
    return (
      <div className="relative mx-auto flex h-full w-full max-w-[20rem] flex-col px-5 pt-0 pb-0 text-center sm:h-[800px] sm:max-w-[21rem] sm:px-8 sm:pt-0">
        {children}
      </div>
    );
  }

  if (fillAvailable) {
    return (
      <div
        className={`relative mx-auto flex min-h-0 w-full max-w-[20rem] flex-1 flex-col px-5 pb-0 text-center sm:max-w-[21rem] sm:px-8 sm:pb-0 ${
          flushTop ? "pt-0 sm:pt-0" : "pt-8 sm:pt-9"
        }`}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={`relative mx-auto aspect-[9/16] w-[18.5rem] px-5 pb-8 text-center sm:h-[800px] sm:w-[20rem] sm:aspect-auto sm:px-8 sm:pb-9 ${
        flushTop ? "pt-0 sm:pt-0" : "pt-8 sm:pt-9"
      }`}
    >
      {children}
    </div>
  );
}

const primaryButtonWrapperClassName = "w-full px-1 sm:mx-auto sm:w-fit sm:px-0";
const primaryButtonClassName =
  "flex w-full items-center justify-center rounded-full px-7 py-3.5 text-[12px] font-medium tracking-[0.11em] whitespace-nowrap transition-all sm:w-auto sm:px-8 sm:text-[13px] sm:tracking-[0.18em]";
const primaryButtonStyle = { wordSpacing: "0.12em" } as const;

function UploadButton({
  loading,
  onSelect,
}: {
  loading: boolean;
  onSelect: () => void;
}) {
  return (
    <div className={primaryButtonWrapperClassName}>
      <button
        type="button"
        onClick={onSelect}
        disabled={loading}
        className={`${primaryButtonClassName} ${
          loading
            ? "cursor-not-allowed bg-[#e56bd2] text-white/85 sm:min-w-[18rem]"
            : "cursor-pointer bg-[#e85fd0] text-white hover:bg-[#de52c5] sm:min-w-[18rem]"
        }`}
        style={primaryButtonStyle}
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
          "PICK A PHOTO"
        )}
      </button>
    </div>
  );
}

function HomeScreen({
  loading,
  onSelectPhoto,
}: {
  loading: boolean;
  onSelectPhoto: () => void;
}) {
  return (
    <div className="relative z-10 flex h-full flex-col justify-between">
      <div className="mx-auto shrink-0 pt-2 sm:pt-3">
        <h1
          className="font-serif text-[3.85rem] leading-none tracking-[0em] text-[#5a3564] sm:text-[4.15rem]"
          style={{
            textShadow: "0.012em 0 currentColor",
          }}
        >
          BeFake
        </h1>
        <p
          className="mx-auto mt-7 max-w-[13rem] text-[1.2rem] leading-[1.45] font-medium sm:max-w-[17rem] sm:text-[1.3rem] sm:leading-[1.45]"
          style={{ color: "rgba(104, 82, 108, 0.62)" }}
        >
          Find out if you&apos;re fake enough for insta.
        </p>
      </div>

      <div className="flex w-full shrink-0 justify-center">
        <UploadButton loading={loading} onSelect={onSelectPhoto} />
      </div>

      <SiteFooter className="shrink-0 pb-2 sm:pb-3" />
    </div>
  );
}

function ResultScreen({
  result,
  onTryAnotherPhoto,
}: {
  result: AnalysisResult;
  onTryAnotherPhoto: () => void;
}) {
  const [shareError, setShareError] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const useCurvedVerdict =
    result.verdict !== "painfully real for insta" && result.verdict !== "too real for insta";
  const displayVerdict = formatVerdictLabel(result.verdict);
  const verdictTextClassName =
    displayVerdict.length > 12
      ? "text-[2.1rem] sm:text-[2.3rem]"
      : "text-[2.45rem] sm:text-[2.65rem]";

  const handleShare = async () => {
    if (sharing) {
      return;
    }

    setSharing(true);
    setShareError(null);

    try {
      await shareOrDownloadResultCard(result);
    } catch (error) {
      console.error("Failed to share result:", error);
      setShareError("Couldn’t create the share card.");
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="relative z-10 flex h-full flex-col items-center justify-between pb-2">
      <div className="mx-auto h-32 w-32 overflow-hidden rounded-full border border-white/60 bg-white/25 shadow-[0_18px_40px_rgba(92,45,64,0.18)] sm:h-36 sm:w-36">
        <img
          src={result.imageSrc}
          alt=""
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-col items-center text-center">
        <div className="flex items-end justify-center leading-none">
          <span className="font-light text-[4.9rem] text-[#5a3564] sm:text-[5.4rem]">
            {result.score}
          </span>
          <span className="mb-2 ml-1 text-[1.8rem] font-light text-[#9a8692] sm:text-[2rem]">
            / 5
          </span>
        </div>

        <div className="mt-5 w-full text-[#5a3564]">
          <div className="opacity-0">
            <StripeRule />
          </div>
          {useCurvedVerdict ? (
            <div className="px-2 py-2">
              <div className="flex items-center justify-center gap-3">
                <CurvedRule flip />
                <p
                  className={`inline-block font-serif leading-[0.95] tracking-[-0.02em] whitespace-nowrap text-[#5a3564] ${verdictTextClassName}`}
                >
                  {displayVerdict}
                </p>
                <CurvedRule />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-3 px-2 py-2">
              <SideStripeRule flip />
              <p
                className={`inline-block font-serif leading-[0.95] tracking-[-0.02em] whitespace-nowrap text-[#5a3564] ${verdictTextClassName}`}
              >
                {displayVerdict}
              </p>
              <SideStripeRule />
            </div>
          )}
          <div className="opacity-0">
            <StripeRule />
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col items-center gap-5">
        <div className={primaryButtonWrapperClassName}>
          <button
            type="button"
            onClick={handleShare}
            disabled={sharing}
            className={`${primaryButtonClassName} cursor-pointer bg-[#e85fd0] text-white hover:bg-[#de52c5] disabled:opacity-100 sm:min-w-[16rem]`}
            style={primaryButtonStyle}
          >
            <span className="flex items-center gap-2">
              <ShareIcon />
              <span>SHARE</span>
            </span>
          </button>
        </div>
        {shareError ? (
          <p className="text-center text-[11px] tracking-[0.08em] text-[#7d5b70]">
            {shareError}
          </p>
        ) : null}
        <button
          type="button"
          onClick={onTryAnotherPhoto}
          className="cursor-pointer bg-transparent text-[11px] font-medium tracking-[0.18em] text-[#6d5667] underline decoration-[0.08em] underline-offset-4 transition-colors hover:text-[#4f3f4e]"
        >
          TRY ANOTHER PHOTO
        </button>
      </div>
    </div>
  );
}

function LoadingScreen({ imageSrc }: { imageSrc: string | null }) {
  return (
    <div className="relative z-10 flex h-full flex-col items-center justify-between pb-2">
      <div className="mx-auto h-32 w-32 overflow-hidden rounded-full border border-white/60 bg-white/25 sm:h-36 sm:w-36">
        {imageSrc ? (
          <img src={imageSrc} alt="" className="h-full w-full object-cover" />
        ) : null}
      </div>

      <div className="relative flex w-full flex-col items-center px-1 text-center sm:px-0">
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-[21.5rem] w-full -translate-x-1/2 animate-pulse rounded-[2rem] bg-white/28 sm:h-[22.5rem] sm:w-[16rem]"
          style={{ animationDuration: "1.15s" }}
        />

        <div className="flex items-end justify-center leading-none opacity-0">
          <span className="font-light text-[4.9rem] sm:text-[5.4rem]">4.4</span>
          <span className="mb-2 ml-1 text-[1.8rem] font-light sm:text-[2rem]">
            / 5
          </span>
        </div>

        <div className="mt-5 w-full text-[#5a3564] opacity-0">
          <StripeRule />
          <div className="flex justify-center px-2 py-2">
            <p className="inline-block font-serif leading-[0.95] tracking-[-0.02em] whitespace-nowrap text-[2.1rem] sm:text-[2.3rem]">
              peak fakeness for insta
            </p>
          </div>
          <StripeRule />
        </div>
      </div>

      <div className="flex w-full flex-col items-center gap-4">
        <div className={primaryButtonWrapperClassName}>
          <div
            className={`${primaryButtonClassName} opacity-0 sm:min-w-[16rem]`}
            style={primaryButtonStyle}
          >
            <span className="flex items-center gap-2">
              <ShareIcon />
              <span>SHARE</span>
            </span>
          </div>
        </div>
        <span className="invisible text-[11px] font-medium tracking-[0.18em]">
          TRY ANOTHER PHOTO
        </span>
      </div>
    </div>
  );
}

function ErrorScreen({
  message,
  onReset,
}: {
  message?: string | null;
  onReset: () => void;
}) {
  return (
    <div className="relative z-10 flex h-full flex-col items-center justify-center text-center">
      <h2 className="font-serif text-[2.1rem] leading-none text-[#5b4658]">
        Something went wrong.
      </h2>
      {message ? (
        <p className="mt-4 max-w-[17rem] text-sm leading-6 text-[#6c5668] sm:max-w-[19rem]">
          {message}
        </p>
      ) : null}
      <button
        onClick={onReset}
        className="mt-8 rounded-full bg-[#fff2f3] px-5 py-3 text-[11px] font-medium tracking-[0.26em] text-[#624d5f] transition-colors hover:bg-white"
      >
        TRY AGAIN
      </button>
    </div>
  );
}

function SiteFooter({
  className = "",
  showPrivacy = true,
}: {
  className?: string;
  showPrivacy?: boolean;
}) {
  return (
    <footer
      className={`flex flex-col items-center text-center text-sm text-[#7c6676] ${className}`}
    >
      <p className="leading-none">by</p>
      <a
        href="https://ente.com/"
        className="mt-2 inline-flex justify-center text-white transition-opacity hover:opacity-75"
      >
        <EnteMark />
      </a>
      {showPrivacy ? (
        <Link
          href="/privacy"
          className="mt-16 inline-block text-sm leading-none text-[#7c6676]/75 underline text-underline-offset-4 transition-colors hover:text-[#5b4658]/85"
        >
          Privacy
        </Link>
      ) : null}
    </footer>
  );
}

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewImage?.startsWith("blob:")) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) {
      return;
    }

    setError(null);
    setResult(null);
    setPreviewImage(null);
    setLoading(true);

    try {
      const { previewUrl, uploadFile } = await prepareUpload(file);
      const imageData = await readFileAsDataUrl(uploadFile);
      setPreviewImage(previewUrl);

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

      const verdict = data.verdict;

      setResult({
        imageSrc: previewUrl,
        score: data.score,
        verdict,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setLoading(false);
    setError(null);
    setResult(null);
    setPreviewImage(null);
  };

  const openImagePicker = () => {
    if (loading) {
      return;
    }

    imageInputRef.current?.click();
  };

  const showHome = !loading && !error && !result;
  const showResult = Boolean(result);
  const showResultLayout = loading || showResult;

  return (
    <main className="relative box-border h-[100dvh] overflow-hidden bg-[color:var(--page-bg)] px-6 py-[72px] sm:px-10">
      <MeshGradientBackground />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="hidden"
        disabled={loading}
      />

      <div
        className={`relative z-10 flex h-full w-full flex-col items-center ${
          showHome
            ? "justify-start sm:justify-center"
            : showResultLayout
              ? ""
              : "justify-center"
        }`}
      >
        <DeviceShell
          fullHeight={showHome}
          flushTop={showResultLayout}
          fillAvailable={showResultLayout}
        >
          {showHome ? (
            <HomeScreen loading={loading} onSelectPhoto={openImagePicker} />
          ) : loading ? (
            <LoadingScreen imageSrc={previewImage} />
          ) : error ? (
            <ErrorScreen message={error} onReset={reset} />
          ) : result ? (
            <ResultScreen result={result} onTryAnotherPhoto={openImagePicker} />
          ) : null}
        </DeviceShell>

        {!showHome && (
          <SiteFooter
            className={showResultLayout ? "pt-20 sm:pt-24" : "mt-10"}
            showPrivacy={!showResultLayout}
          />
        )}
      </div>
    </main>
  );
}
