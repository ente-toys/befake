import { Buffer } from "node:buffer";

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const SCORE_PROMPT = `You are an image evaluation system for a satirical website called BeFake.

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
- Return only the rating number

Consider subtle cues such as:
- effortlessness vs visible effort
- composition and framing
- lighting and mood
- aesthetic coherence
- perceived lifestyle signaling
- authenticity vs performance`;

type ParsedImagePayload =
  | {
      error: string;
    }
  | {
      base64Data: string;
      mimeType: string;
    };

type GeminiResponse = {
  candidates?: Array<{
    finishReason?: string;
    finishMessage?: string;
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  promptFeedback?: {
    blockReason?: string;
    blockReasonMessage?: string;
  };
  usageMetadata?: unknown;
  error?: {
    message?: string;
  };
};

function getVerdict(score: number) {
  if (score < 2.3) {
    return "painfully real for insta";
  }

  if (score < 3.8) {
    return "too real for insta";
  }

  if (score < 4.4) {
    return "fake enough for insta";
  }

  return "peak fakeness for insta";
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

function getGeminiText(response: GeminiResponse) {
  return (
    response.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? ""
  );
}

function getGeminiDebugDetails(response: GeminiResponse) {
  const firstCandidate = response.candidates?.[0];

  return {
    finishReason: firstCandidate?.finishReason ?? null,
    finishMessage: firstCandidate?.finishMessage ?? null,
    parts:
      firstCandidate?.content?.parts?.map((part) => ({
        text: part.text ?? null,
      })) ?? [],
    promptFeedback: response.promptFeedback ?? null,
    usageMetadata: response.usageMetadata ?? null,
  };
}

async function parseImagePayload(request: Request): Promise<ParsedImagePayload> {
  const { image } = await request.json();

  if (typeof image !== "string" || !image) {
    return { error: "No image provided" };
  }

  const matches = image.match(/^data:(.+);base64,(.+)$/);
  if (!matches) {
    return { error: "Invalid image format" };
  }

  return {
    mimeType: matches[1],
    base64Data: matches[2],
  };
}

async function generateScore(
  apiKey: string,
  payload: { base64Data: string; mimeType: string }
) {
  const response = await fetch(GEMINI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { text: SCORE_PROMPT },
            {
              inlineData: {
                mimeType: payload.mimeType,
                data: payload.base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 32,
        thinkingConfig: {
          thinkingBudget: 0,
        },
      },
    }),
  });

  const data = (await response.json()) as GeminiResponse;

  if (!response.ok) {
    const message = data.error?.message || "Gemini request failed";
    throw {
      status: response.status,
      message,
    };
  }

  return data;
}

export async function POST(request: Request) {
  try {
    const payload = await parseImagePayload(request);
    if ("error" in payload) {
      return Response.json({ error: payload.error }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "API key not configured" },
        { status: 500 }
      );
    }

    const geminiResponse = await generateScore(apiKey, payload);
    const rawScore = getGeminiText(geminiResponse);
    const normalizedScore = normalizeScore(rawScore);

    if (!normalizedScore) {
      if (process.env.NODE_ENV !== "production") {
        return Response.json(
          {
            error: `Failed to parse Gemini score: ${rawScore}`,
            debug: getGeminiDebugDetails(geminiResponse),
          },
          { status: 500 }
        );
      }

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

    if (process.env.NODE_ENV !== "production" && err.message) {
      return Response.json(
        { error: err.message },
        { status: err.status && err.status >= 400 ? err.status : 500 }
      );
    }

    return Response.json(
      { error: "Failed to score image. Try again." },
      { status: 500 }
    );
  }
}
