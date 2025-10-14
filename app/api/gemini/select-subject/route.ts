import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenAI } from "@google/genai"

export async function POST(request: NextRequest) {
  try {
    const { imageDataUrl } = await request.json()

    if (!process.env.API_KEY) {
      return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 })
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY })

    const [header, data] = imageDataUrl.split(",")
    const mimeType = header.match(/:(.*?);/)?.[1] || "image/png"

    const prompt = `Analyze the provided image and identify the main subject. Return a JSON object containing a single key "subjectPolygon", which is an array of {x, y} points that tightly outlines the subject. Respond with only the JSON object.`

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
    const result = JSON.parse(cleanedText)

    return NextResponse.json({ polygon: result.subjectPolygon || [] })
  } catch (error: any) {
    console.error("Error in select-subject:", error)
    return NextResponse.json({ error: error.message || "Failed to select subject" }, { status: 500 })
  }
}
