import { GoogleGenerativeAI } from "@google/generative-ai";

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

const prompt = `You are generating fake Instagram captions for a parody account.

Look at this image and write an overwrought motivational Instagram caption. The joke is that you're applying life-coach sincerity to something completely mundane.

Strategies (pick what fits):
- Latch onto an irrelevant background detail and treat it as the point
- Misread an awkward action as a metaphor for self-actualization  
- Treat a random object's existence as a "lesson"
- Ignore the obvious subject entirely

Tone: Completely sincere. You genuinely believe this is profound.

Rules:
- Vary your opening: "Sometimes you have to..." / "This is your sign to..." / "Reminder:" / "Here's the truth no one tells you:" / "The universe doesn't make mistakes." / or similar energy
- Never name products, brands, people, or places directly
- If there's a prominent popular brand, add #ad #BrandName at the end (just one brand)
- Under 50 words. Single paragraph.
- End with #befake
- Output only the caption`;
    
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
    const text = response.text();

    return Response.json({ result: text });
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
      { error: "Failed to generate caption. Try again." },
      { status: 500 }
    );
  }
}
