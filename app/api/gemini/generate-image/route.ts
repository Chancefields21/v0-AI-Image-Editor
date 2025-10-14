import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenAI } from "@google/genai"

export async function POST(request: NextRequest) {
  try {
    const { prompt, aspectRatio } = await request.json()

    if (!process.env.API_KEY) {
      return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 })
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY })

    const fullPrompt = `A photorealistic, high-resolution image of: ${prompt}.`

    const response = await ai.models.generateImages({
      model: "imagen-3.0-generate-002",
      prompt: fullPrompt,
      config: {
        numberOfImages: 1,
        outputMimeType: "image/png",
        aspectRatio: aspectRatio,
      },
    })

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes = response.generatedImages[0].image.imageBytes
      const resultDataUrl = `data:image/png;base64,${base64ImageBytes}`
      return NextResponse.json({ imageDataUrl: resultDataUrl })
    }

    throw new Error("No image data in response")
  } catch (error: any) {
    console.error("Error in generate-image:", error)
    return NextResponse.json({ error: error.message || "Failed to generate image" }, { status: 500 })
  }
}
