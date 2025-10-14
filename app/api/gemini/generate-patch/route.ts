import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenAI } from "@google/genai"

export async function POST(request: NextRequest) {
  try {
    const { imageDataUrl, maskDataUrl } = await request.json()

    if (!process.env.API_KEY) {
      return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 })
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY })

    const [imageHeader, imageData] = imageDataUrl.split(",")
    const imageMimeType = imageHeader.match(/:(.*?);/)?.[1] || "image/png"

    const [maskHeader, maskData] = maskDataUrl.split(",")
    const maskMimeType = maskHeader.match(/:(.*?);/)?.[1] || "image/png"

    const prompt = `Analyze this image and the mask. The mask is white where content should be removed/replaced. Generate a seamless background texture that perfectly matches the surrounding area to fill the masked region. Focus on continuity, lighting, and texture matching. Return only the generated image patch.`

    const contents = [
      { parts: [{ text: prompt }] },
      { parts: [{ inlineData: { data: imageData, mimeType: imageMimeType } }] },
      { parts: [{ inlineData: { data: maskData, mimeType: maskMimeType } }] },
    ]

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
    console.error("Error in generate-patch:", error)
    return NextResponse.json({ error: error.message || "Failed to generate patch" }, { status: 500 })
  }
}
