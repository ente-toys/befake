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

    const prompt = `You are a parody Instagram caption generator. Look at this image and generate an absurdly over-the-top, cringe-worthy Instagram caption that sounds completely fake but is written totally straight-faced.

Pick ONE of these caption styles at random and commit fully:
- Hustle/grind culture ("Rise and grind. While you were sleeping, I was...")
- Toxic positivity ("Choose joy. Every single day is a gift...")
- Fake deep/philosophical ("Sometimes you have to lose yourself to find yourself...")
- Couple goals cringe ("He's not just my boyfriend, he's my best friend, my soulmate, my rock...")
- Wanderlust/travel ("Not all who wander are lost. Some of us are just...")
- Self-care guru ("Protecting my peace. Setting boundaries. Glowing up...")
- Humble brag ("So grateful. Never thought a kid from [place] would...")
- Fitness motivation ("Pain is temporary. Glory is forever...")
- Boss babe/entrepreneur ("Building my empire one day at a time...")

Rules:
- Write it completely straight, no winking at the camera
- Make it obviously fake but written as if the person posting genuinely believes it
- Include relevant emojis scattered throughout
- Add 5-15 hashtags at the end
- The more mundane the image, the more dramatic the caption should be
- Keep it under 200 words
- Just output the caption, nothing else`;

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
  } catch (error) {
    console.error("Error analyzing image:", error);
    return Response.json(
      { error: "Failed to analyze image" },
      { status: 500 }
    );
  }
}
