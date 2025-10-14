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

    const prompt = `Upscale this image to a higher resolution while preserving all details, textures, and quality. Enhance sharpness and clarity. Return the upscaled image.`

    const contents = [{ parts: [{ text: prompt }] }, { parts: [{ inlineData: { data, mimeType } }] }]

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      contents,
    })

    const part = response.candidates?.[0]?.content?.parts?.[0]
    if (part && "inlineData" in part && part.inlineData) {
      const resultDataUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`
      return NextResponse.json({ imageDataUrl: resultDataUrl })
    }

    throw new Error("No image data in response")
  } catch (error: any) {
    console.error("Error in upscale:", error)
    return NextResponse.json({ error: error.message || "Failed to upscale image" }, { status: 500 })
  }
}
