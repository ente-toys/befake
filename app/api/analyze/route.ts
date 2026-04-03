import { GoogleGenerativeAI } from "@google/generative-ai";

function getVerdict(score: number) {
  if (score < 3.5) {
    return "Not fake enough.";
  }

  if (score > 4.3) {
    return "Completely fake.";
  }

  return "Fake enough.";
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

  const bounded = Math.min(4.7, Math.max(1.5, parsed));
  return bounded.toFixed(2);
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
- Score must be between 1.50 and 4.70
- Use exactly two decimal places
- Be strict, consistent, emotionally neutral, and impersonal
- Avoid extreme scores unless strongly warranted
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
