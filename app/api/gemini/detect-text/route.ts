import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenAI } from "@google/genai"
import { getBoundsFromQuad } from "@/lib/utils/geometry-utils"

export async function POST(request: NextRequest) {
  try {
    const { imageDataUrl } = await request.json()

    if (!process.env.API_KEY) {
      return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 })
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY })

    const [header, data] = imageDataUrl.split(",")
    const mimeType = header.match(/:(.*?);/)?.[1] || "image/png"

    const prompt = `Analyze the provided image and identify all distinct text regions. Return a JSON array of objects. For each region, provide:
1.  text: The detected text content.
2.  quad: A precise quadrilateral with four {x, y} corner points in clockwise order (top-left, top-right, bottom-right, bottom-left).
3.  style: An object with color (hex string), fontSize (pixels), fontFamily, fontWeight ('normal', 'bold'), fontStyle ('normal', 'italic'), rotation (degrees).
4.  confidence: A confidence score from 0 to 1.
5.  textBaseline: The vertical alignment ('top', 'middle', 'bottom', 'alphabetic').
6.  letterSpacing: The spacing between characters in pixels.
7.  lineHeight: The height of a line of text as a multiplier of the font size (e.g., 1.2).
8.  textShadow: (Optional) If a shadow is present, an object with {color, offsetX, offsetY, blurRadius}.
9.  textStroke: (Optional) If the text has an outline, an object with {color, width}.
10. contextualHints: An array of strings describing the context (e.g., 'on a sign', 'part of a logo').
11. semanticRole: The role of the text ('heading', 'body', 'caption', 'logo', 'decorative').
Respond with only the JSON array.`

    const contents = [
      {
        parts: [{ inlineData: { data, mimeType } }, { text: prompt }],
      },
    ]

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      contents,
    })

    const text = response.text
    const cleanedText = text.replace(/^```json\n?/, "").replace(/```$/, "")
    const regions = JSON.parse(cleanedText)

    const enhancedRegions = (regions || []).map((region: any, index: number) => ({
      ...region,
      id: `text-region-${Date.now()}-${index}`,
      bounds: getBoundsFromQuad(region.quad),
    }))

    return NextResponse.json({ regions: enhancedRegions })
  } catch (error: any) {
    console.error("Error in detect-text:", error)
    return NextResponse.json({ error: error.message || "Failed to detect text" }, { status: 500 })
  }
}
