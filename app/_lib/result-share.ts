"use client";

const EXPORT_WIDTH = 1080;
const EXPORT_HEIGHT = 1080;
const FILE_NAME = "befake-share-card.png";
const SIDE_STRIPE_RULE_WIDTH = 140;
const ENTE_MARK_SRC = "/ente.svg";
const ENTE_MARK_BOX_ASPECT_RATIO = 28 / 66;
const ORNAMENT_COLOR = "rgba(141, 115, 130, 0.65)";

export interface ResultShareCardData {
  imageSrc: string;
  score: string;
  verdict: string;
}

export function formatVerdictLabel(verdict: string) {
  const normalizedVerdict = verdict.toLowerCase();

  if (
    normalizedVerdict === "painfully real" ||
    normalizedVerdict === "fake enough" ||
    normalizedVerdict === "peak fakeness" ||
    normalizedVerdict === "too real"
  ) {
    return `${normalizedVerdict} for insta`;
  }

  if (
    normalizedVerdict === "painfully real for insta" ||
    normalizedVerdict === "fake enough for insta" ||
    normalizedVerdict === "peak fakeness for insta" ||
    normalizedVerdict === "too real for insta"
  ) {
    return normalizedVerdict;
  }

  return verdict;
}

function getFamilyFromVariable(variableName: string, fallback: string) {
  if (typeof window === "undefined") {
    return fallback;
  }

  const resolvedValue = getComputedStyle(document.body)
    .getPropertyValue(variableName)
    .trim();

  return resolvedValue || fallback;
}

async function ensureFontsLoaded(serifFamily: string, sansFamily: string) {
  if (typeof document === "undefined" || !("fonts" in document)) {
    return;
  }

  await Promise.allSettled([
    document.fonts.load(`400 74px ${serifFamily}`),
    document.fonts.load(`400 92px ${serifFamily}`),
    document.fonts.load(`400 132px ${sansFamily}`),
    document.fonts.load(`400 48px ${sansFamily}`),
  ]);
  await document.fonts.ready.catch(() => undefined);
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

function dataUrlToBlob(dataUrl: string) {
  const [metadata, base64Data] = dataUrl.split(",");
  if (!metadata || !base64Data) {
    throw new Error("Unable to serialize image");
  }

  const mimeMatch = metadata.match(/data:(.*?);base64/);
  const mimeType = mimeMatch?.[1] ?? "image/png";
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return new Blob([bytes], { type: mimeType });
}

async function canvasToPngBlob(canvas: HTMLCanvasElement) {
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/png");
  });

  if (blob) {
    return blob;
  }

  return dataUrlToBlob(canvas.toDataURL("image/png"));
}

function downloadBlob(blob: Blob, fileName: string) {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  link.click();

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1000);
}

function isMobileDevice() {
  const nav = navigator as Navigator & {
    userAgentData?: { mobile?: boolean };
  };

  if (nav.userAgentData?.mobile) {
    return true;
  }

  const matchesTouchTablet =
    navigator.maxTouchPoints > 1 && window.matchMedia("(max-width: 1024px)").matches;

  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || matchesTouchTablet;
}

function canShareFile(file: File) {
  if (!("share" in navigator)) {
    return false;
  }

  if (typeof navigator.canShare !== "function") {
    return isMobileDevice();
  }

  try {
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

function canShareData(data: ShareData) {
  if (!("share" in navigator) || typeof navigator.canShare !== "function") {
    return false;
  }

  try {
    return navigator.canShare(data);
  } catch {
    return false;
  }
}

async function tryNativeShare(shareData: ShareData) {
  if (!("share" in navigator)) {
    return false;
  }

  if (typeof navigator.canShare === "function" && !canShareData(shareData)) {
    return false;
  }

  try {
    await navigator.share(shareData);
    return true;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return true;
    }

    return false;
  }
}

function drawStripeRule(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  barCount: number,
) {
  const gap = 12;
  const barWidth = (width - gap * (barCount - 1)) / barCount;
  const barHeight = 12;
  const skew = 7;

  context.save();
  context.fillStyle = ORNAMENT_COLOR;

  for (let index = 0; index < barCount; index += 1) {
    const barX = x + index * (barWidth + gap);
    context.beginPath();
    context.moveTo(barX + skew, y);
    context.lineTo(barX + barWidth, y);
    context.lineTo(barX + barWidth - skew, y + barHeight);
    context.lineTo(barX, y + barHeight);
    context.closePath();
    context.fill();
  }

  context.restore();
}

function drawSideStripeRule(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  flip = false,
) {
  context.save();
  context.translate(x, y);

  if (flip) {
    context.scale(-1, 1);
  }

  drawStripeRule(context, 0, 0, SIDE_STRIPE_RULE_WIDTH, 5);
  context.restore();
}

function drawCurvedRule(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  flip = false,
) {
  context.save();
  context.translate(x, y);

  if (flip) {
    context.scale(-1, 1);
  }

  context.beginPath();
  context.moveTo(0, 8);
  context.bezierCurveTo(8, 0, 16, 0, 24, 8);
  context.bezierCurveTo(32, 16, 40, 16, 48, 8);
  context.bezierCurveTo(56, 0, 64, 0, 72, 8);
  context.bezierCurveTo(80, 16, 88, 16, 96, 8);
  context.bezierCurveTo(104, 0, 112, 0, 120, 8);
  context.strokeStyle = ORNAMENT_COLOR;
  context.lineCap = "round";
  context.lineWidth = 2.7;
  context.stroke();
  context.restore();
}

function fillRoundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const clampedRadius = Math.max(0, Math.min(radius, width / 2, height / 2));

  context.beginPath();
  context.moveTo(x + clampedRadius, y);
  context.lineTo(x + width - clampedRadius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + clampedRadius);
  context.lineTo(x + width, y + height - clampedRadius);
  context.quadraticCurveTo(x + width, y + height, x + width - clampedRadius, y + height);
  context.lineTo(x + clampedRadius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - clampedRadius);
  context.lineTo(x, y + clampedRadius);
  context.quadraticCurveTo(x, y, x + clampedRadius, y);
  context.closePath();
  context.fill();
}

function drawEnteMark(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
) {
  const height = width * ENTE_MARK_BOX_ASPECT_RATIO;
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  const drawX = x + (width - drawWidth) / 2;
  const drawY = y + (height - drawHeight) / 2;
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = Math.max(Math.ceil(drawWidth), 1);
  maskCanvas.height = Math.max(Math.ceil(drawHeight), 1);

  const maskContext = maskCanvas.getContext("2d");
  if (!maskContext) {
    throw new Error("2D canvas is unavailable");
  }

  maskContext.drawImage(image, 0, 0, maskCanvas.width, maskCanvas.height);
  maskContext.globalCompositeOperation = "source-in";
  maskContext.fillStyle = "#ffffff";
  maskContext.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

  context.drawImage(maskCanvas, drawX, drawY, drawWidth, drawHeight);
  return { height, width };
}

function fillMeshBackground(context: CanvasRenderingContext2D) {
  context.fillStyle = "#ebbfbc";
  context.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);

  const gradient = context.createLinearGradient(0, 0, 0, EXPORT_HEIGHT);
  gradient.addColorStop(0, "rgba(255, 247, 245, 0.48)");
  gradient.addColorStop(0.38, "rgba(255, 224, 232, 0.14)");
  gradient.addColorStop(1, "rgba(201, 121, 149, 0.18)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);

  const glows = [
    {
      colors: ["rgba(219, 127, 154, 0.28)", "rgba(219, 127, 154, 0)"],
      radius: 560,
      x: EXPORT_WIDTH * 0.22,
      y: EXPORT_HEIGHT * 0.27,
    },
    {
      colors: ["rgba(255, 215, 202, 0.66)", "rgba(255, 215, 202, 0)"],
      radius: 520,
      x: EXPORT_WIDTH * 0.78,
      y: EXPORT_HEIGHT * 0.2,
    },
    {
      colors: ["rgba(145, 101, 118, 0.26)", "rgba(145, 101, 118, 0)"],
      radius: 760,
      x: EXPORT_WIDTH * 0.58,
      y: EXPORT_HEIGHT * 0.78,
    },
  ] as const;

  for (const glow of glows) {
    const radial = context.createRadialGradient(
      glow.x,
      glow.y,
      0,
      glow.x,
      glow.y,
      glow.radius,
    );
    radial.addColorStop(0, glow.colors[0]);
    radial.addColorStop(1, glow.colors[1]);
    context.fillStyle = radial;
    context.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
  }
}

function drawCoverImage(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  const drawX = x + (width - drawWidth) / 2;
  const drawY = y + (height - drawHeight) / 2;

  context.drawImage(image, drawX, drawY, drawWidth, drawHeight);
}

function drawFaceCircle(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  centerX: number,
  centerY: number,
  radius: number,
) {
  const diameter = radius * 2;

  const halo = context.createRadialGradient(
    centerX,
    centerY,
    radius * 0.45,
    centerX,
    centerY,
    radius * 1.45,
  );
  halo.addColorStop(0, "rgba(255, 255, 255, 0.28)");
  halo.addColorStop(1, "rgba(255, 255, 255, 0)");
  context.fillStyle = halo;
  context.fillRect(centerX - radius * 1.7, centerY - radius * 1.7, radius * 3.4, radius * 3.4);

  context.save();
  context.beginPath();
  context.arc(centerX, centerY, radius + 8, 0, Math.PI * 2);
  context.fillStyle = "rgba(255, 255, 255, 0.42)";
  context.shadowBlur = 52;
  context.shadowColor = "rgba(116, 65, 89, 0.28)";
  context.fill();
  context.restore();

  context.save();
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.clip();
  drawCoverImage(context, image, centerX - radius, centerY - radius, diameter, diameter);
  context.restore();

  context.save();
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.strokeStyle = "rgba(255, 255, 255, 0.78)";
  context.lineWidth = 10;
  context.stroke();
  context.restore();
}

function getVerdictFontSize(
  context: CanvasRenderingContext2D,
  verdict: string,
  serifFamily: string,
) {
  const fontSizes = [104, 96, 88, 80, 72, 66];

  for (const fontSize of fontSizes) {
    context.font = `400 ${fontSize}px ${serifFamily}`;
    if (context.measureText(verdict).width <= 620) {
      return fontSize;
    }
  }

  return 66;
}

export async function createResultShareImage(card: ResultShareCardData) {
  const canvas = document.createElement("canvas");
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("2D canvas is unavailable");
  }

  const serifFamily = getFamilyFromVariable("--font-instrument-serif", "serif");
  const sansFamily = getFamilyFromVariable("--font-inter", "sans-serif");
  const [image, enteMarkImage] = await Promise.all([
    loadImage(card.imageSrc),
    loadImage(ENTE_MARK_SRC),
    ensureFontsLoaded(serifFamily, sansFamily),
  ]);
  const verdict = formatVerdictLabel(card.verdict);
  const useCurvedVerdict =
    verdict !== "painfully real for insta" && verdict !== "too real for insta";

  fillMeshBackground(context);

  drawFaceCircle(context, image, EXPORT_WIDTH / 2, 252, 156);

  const scoreY = 588;
  const suffixGap = 16;
  const scoreText = card.score;
  const suffixText = "/ 5";
  context.textBaseline = "alphabetic";
  context.font = `400 132px ${sansFamily}`;
  const scoreWidth = context.measureText(scoreText).width;
  context.font = `400 52px ${sansFamily}`;
  const suffixWidth = context.measureText(suffixText).width;
  const scoreStartX = (EXPORT_WIDTH - scoreWidth - suffixWidth - suffixGap) / 2;

  context.textAlign = "left";
  context.fillStyle = "#5a3564";
  context.font = `400 132px ${sansFamily}`;
  context.fillText(scoreText, scoreStartX, scoreY);

  context.fillStyle = "rgba(104, 82, 108, 0.68)";
  context.font = `400 52px ${sansFamily}`;
  context.fillText(suffixText, scoreStartX + scoreWidth + suffixGap, scoreY - 6);

  const verdictFontSize = getVerdictFontSize(context, verdict, serifFamily);
  const verdictY = 704;
  const badgePaddingX = 40;
  const badgePaddingY = 14;
  context.textBaseline = "middle";
  context.fillStyle = "#5a3564";
  context.font = `400 ${verdictFontSize}px ${serifFamily}`;
  const verdictMetrics = context.measureText(verdict);
  const verdictWidth = verdictMetrics.width;
  const verdictHeight = Math.max(
    verdictMetrics.actualBoundingBoxAscent + verdictMetrics.actualBoundingBoxDescent,
    verdictFontSize * 0.82,
  );
  const badgeWidth = verdictWidth + badgePaddingX * 2;
  const badgeHeight = verdictHeight + badgePaddingY * 2;
  const badgeX = EXPORT_WIDTH / 2 - badgeWidth / 2;
  const badgeY = verdictY - badgeHeight / 2;
  const badgeRadius = badgeHeight / 2;
  const ornamentGap = 34;
  const leftRuleAnchorX = badgeX - ornamentGap;
  const rightRuleAnchorX = badgeX + badgeWidth + ornamentGap;
  if (useCurvedVerdict) {
    drawCurvedRule(context, leftRuleAnchorX, verdictY - 8, true);
    drawCurvedRule(context, rightRuleAnchorX, verdictY - 8);
  } else {
    drawSideStripeRule(context, leftRuleAnchorX, verdictY - 6, true);
    drawSideStripeRule(context, rightRuleAnchorX, verdictY - 6);
  }

  context.fillStyle = "#e85fd0";
  fillRoundedRect(context, badgeX, badgeY, badgeWidth, badgeHeight, badgeRadius);

  context.textAlign = "left";
  context.fillStyle = "#ffffff";
  context.font = `400 ${verdictFontSize}px ${serifFamily}`;
  context.fillText(verdict, badgeX + badgePaddingX, verdictY);

  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillStyle = "#5a3564";
  context.font = `400 60px ${serifFamily}`;
  context.fillText("BeFa.ke", 72, 1002);

  const footerTop = 944;
  const byText = "by";
  const byGap = 20;
  const enteMarkWidth = 126;
  const enteMarkYOffset = 6;
  context.font = `500 28px ${sansFamily}`;
  const byWidth = context.measureText(byText).width;
  const groupWidth = byWidth + byGap + enteMarkWidth;
  const groupStartX = EXPORT_WIDTH - 72 - groupWidth;
  const enteMarkX = groupStartX + byWidth + byGap;
  context.fillStyle = "#7c6676";
  const enteMarkPosition = drawEnteMark(
    context,
    enteMarkImage,
    enteMarkX,
    footerTop + enteMarkYOffset,
    enteMarkWidth,
  );
  const byMetrics = context.measureText(byText);
  const byBaseline =
    footerTop +
    enteMarkPosition.height / 2 +
    (byMetrics.actualBoundingBoxAscent - byMetrics.actualBoundingBoxDescent) / 2 +
    12;
  context.fillText(byText, groupStartX, byBaseline);

  return canvasToPngBlob(canvas);
}

export async function shareOrDownloadResultCard(card: ResultShareCardData) {
  const blob = await createResultShareImage(card);
  const file = new File([blob], FILE_NAME, { type: "image/png" });
  const shareAttempts: ShareData[] = isMobileDevice() ? [{ files: [file] }] : [];

  for (const shareData of shareAttempts) {
    if (
      "files" in shareData &&
      shareData.files &&
      shareData.files.length > 0 &&
      !canShareFile(shareData.files[0])
    ) {
      continue;
    }

    if (await tryNativeShare(shareData)) {
      return;
    }
  }

  downloadBlob(blob, FILE_NAME);
}
