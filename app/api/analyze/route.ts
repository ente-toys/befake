import { GoogleGenerativeAI } from "@google/generative-ai";

export const runtime = "edge";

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
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Extract base64 data and mime type from data URL
    const matches = image.match(/^data:(.+);base64,(.+)$/);
    if (!matches) {
      return Response.json({ error: "Invalid image format" }, { status: 400 });
    }

    const mimeType = matches[1];
    const base64Data = matches[2];

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      },
      "Describe this image in detail. What do you see?",
    ]);

    const response = result.response;
    const text = response.text();

    return Response.json({ result: text });
  } catch (error) {
    console.error("Error analyzing image:", error);
    return Response.json(
      { error: "Failed to analyze image" },
      { status: 500 }
    );
  }
}
