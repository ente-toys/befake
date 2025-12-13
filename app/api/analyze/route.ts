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

Look at this image.

First, identify what makes it unintentionally resemble an inspirational photo—the visual element that could be mistaken for something profound. Then write a sincere, overwrought motivational Instagram caption that treats that element as genuinely meaningful. Play it completely straight.

Rules:
- Vary your opening. Use one of these styles (or similar energy):
  "Sometimes you have to..." / "This is your sign to..." / "Reminder:" / "Read this if you needed to hear it today:" / "Not every day will be easy. But..." / "Here's the truth no one tells you:" / "A gentle reminder:" / "The universe doesn't make mistakes." / "Trust the timing of your life." / "It's okay to..." / or just be direct
- Avoid the obvious interpretation of the scene
- Never explicitly mention products, people, places, etc
- If there's a visible brand, just add #ad #BrandName at the end
- Under 50 words
- End it with #befake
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
