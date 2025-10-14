import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenAI } from "@google/genai"

export async function POST(request: NextRequest) {
  try {
    const { originalRegion, newText } = await request.json()

    if (!process.env.API_KEY) {
      return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 })
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY })

    const prompt = `You are an expert typographer. Determine the optimal way to replace text in an image.
Given the original text's properties and the new text content, provide the best layout for maximum readability.
The new text must fit within the original bounding box: {width: ${originalRegion.bounds.width}, height: ${originalRegion.bounds.height}}.

Original text properties:
- Font Family: ${originalRegion.style.fontFamily}
- Font Size: ${originalRegion.style.fontSize}px
- Font Weight: ${originalRegion.style.fontWeight}
- Color: ${originalRegion.style.color}
- Semantic Role: ${originalRegion.semanticRole}

New text: "${newText}"

Return a JSON object with:
1. optimalText: The new text with line breaks ('\\n') to fit optimally.
2. optimalStyle: Style adjustments (only include fontSize if changed).
3. justification: The best alignment ('left', 'center', or 'right').
Respond with only the JSON object.`

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      contents: [{ parts: [{ text: prompt }] }],
    })

    const text = response.text
    const cleanedText = text.replace(/^```json\n?/, "").replace(/```$/, "")
    const result = JSON.parse(cleanedText)

    return NextResponse.json(result)
  } catch (error: any) {
    console.error("Error in optimize-text:", error)
    return NextResponse.json({ error: error.message || "Failed to optimize text" }, { status: 500 })
  }
}
