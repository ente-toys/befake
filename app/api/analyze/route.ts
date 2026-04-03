import { GoogleGenerativeAI } from "@google/generative-ai";

function getVerdict(score: number) {
  if (score < 2.3) {
    return "painfully real";
  }

  if (score < 3.8) {
    return "too real";
  }

  if (score < 4.4) {
    return "fake enough";
  }

  return "peak fakeness";
}

function normalizeScore(raw: string) {
  const match = raw.match(/-?\d+(?:\.\d+)?/);
  if (!match) {
    return null;
  }

  const parsed = Number.parseFloat(match[0]);
  if (Number.isNaN(parsed)) {
    return null;
  }

  const bounded = Math.min(4.8, Math.max(0.8, parsed));
  return bounded.toFixed(1);
}

export async function POST(request: Request) {
  try {
    const { image } = await request.json();

    if (!image) {
      return Response.json({ error: "No image provided" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "API key not configured" },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Extract base64 data and mime type from data URL
    const matches = image.match(/^data:(.+);base64,(.+)$/);
    if (!matches) {
      return Response.json({ error: "Invalid image format" }, { status: 400 });
    }

    const mimeType = matches[1];
    const base64Data = matches[2];

    const prompt = `You are an image evaluation system for a satirical website called BeFake.

Your task is to rate how strongly this image projects a curated, socially performative online identity.

Judge only the styling and presentation shown in the image. Do not infer the person's real worth, morality, personality, or hidden character.

This is not about objective beauty or technical image quality. It is about perceived social media presentation quality.

Rules:
- Score must be between 0.8 and 4.8
- Use exactly one decimal place
- Be strict, consistent, emotionally neutral, and impersonal
- Use the full scoring range when justified. Do not cluster scores too tightly around the middle.
- Reserve 0.8 to 2.2 for rare edge cases only: unusually raw, awkward, accidental, badly framed, low-effort, anti-aesthetic, or actively unflattering photos
- Use 2.3 to 3.7 for the default real-photo range: casual, everyday, sincere, lightly curated, modestly flattering, or low-performance photos that still look intentionally postable
- If the image is performative but not extreme, score it from 3.8 to 4.3
- If the image is highly performative, heavily curated, or strongly signaling, score it from 4.4 to 4.8
- These score bands map to verdicts as follows: 0.8 to 2.2 is "painfully real", 2.3 to 3.7 is "too real", 3.8 to 4.3 is "fake enough", and 4.4 to 4.8 is "peak fakeness"
- If unsure between 0.8 to 2.2 and 2.3 to 3.7, choose 2.3 to 3.7
- Return just the rating number

Consider subtle cues such as:
- effortlessness vs visible effort
- composition and framing
- lighting and mood
- aesthetic coherence
- perceived lifestyle signaling
- authenticity vs performance`;

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      },
      prompt,
    ]);

    const response = result.response;
    const normalizedScore = normalizeScore(response.text());

    if (!normalizedScore) {
      return Response.json(
        { error: "Failed to score image. Try again." },
        { status: 500 }
      );
    }

    const scoreValue = Number.parseFloat(normalizedScore);

    return Response.json({
      score: normalizedScore,
      verdict: getVerdict(scoreValue),
    });
  } catch (error: unknown) {
    console.error("Error analyzing image:", error);

    const err = error as { status?: number; message?: string };

    if (err.status === 429) {
      return Response.json(
        { error: "Too many requests. Wait a minute and try again." },
        { status: 429 }
      );
    }

    return Response.json(
      { error: "Failed to score image. Try again." },
      { status: 500 }
    );
  }
}
