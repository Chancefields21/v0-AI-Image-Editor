"use client"

import { useState } from "react"
import { useEditorStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  getBase64FromImage,
  createMaskFromBounds,
  createMaskFromPolygon,
  imageFromBase64,
} from "@/lib/utils/image-utils"

export function RightPanel() {
  const activeTool = useEditorStore((state) => state.activeTool)
  const layers = useEditorStore((state) => state.layers)
  const brushConfig = useEditorStore((state) => state.brushConfig)
  const setBrushConfig = useEditorStore((state) => state.setBrushConfig)
  const imageGenConfig = useEditorStore((state) => state.imageGenConfig)
  const setImageGenConfig = useEditorStore((state) => state.setImageGenConfig)
  const textEditConfig = useEditorStore((state) => state.textEditConfig)
  const setTextConfig = useEditorStore((state) => state.setTextConfig)
  const selectionBounds = useEditorStore((state) => state.selectionBounds)
  const subjectPolygon = useEditorStore((state) => state.subjectPolygon)
  const addLayer = useEditorStore((state) => state.addLayer)
  const addNotification = useEditorStore((state) => state.addNotification)
  const startLoading = useEditorStore((state) => state.startLoading)
  const stopLoading = useEditorStore((state) => state.stopLoading)

  const [generativeFillPrompt, setGenerativeFillPrompt] = useState("")

  const handleDetectText = async () => {
    const baseLayer = layers[0]
    if (!baseLayer) return

    startLoading("Analyzing text with Gemini...")
    const imageDataUrl = getBase64FromImage(baseLayer.image)

    try {
      const response = await fetch("/api/gemini/detect-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to detect text")
      }

      setTextConfig({ detectedRegions: data.regions })
      addNotification("success", `Detected ${data.regions.length} text region(s).`)
    } catch (error: any) {
      addNotification("error", error.message || "Failed to detect text regions.")
    } finally {
      stopLoading()
    }
  }

  const handleGenerativeFill = async () => {
    const baseLayer = layers[0]
    if (!baseLayer || (!selectionBounds && !subjectPolygon)) {
      addNotification("error", "Please select an area or detect a subject first.")
      return
    }

    startLoading("Performing AI generation...")
    const { naturalWidth, naturalHeight } = baseLayer.image
    const imageDataUrl = getBase64FromImage(baseLayer.image)
    const maskDataUrl = selectionBounds
      ? createMaskFromBounds(naturalWidth, naturalHeight, selectionBounds)
      : createMaskFromPolygon(naturalWidth, naturalHeight, subjectPolygon!)

    try {
      const response = await fetch("/api/gemini/generate-patch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl, maskDataUrl }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate patch")
      }

      const patchImage = await imageFromBase64(data.imageDataUrl)
      addLayer(patchImage, `Fill: ${generativeFillPrompt.substring(0, 20)}...`)
      addNotification("success", "Generative fill applied.")
      useEditorStore.getState().setSelectionBounds(null)
      useEditorStore.getState().setSubjectPolygon(null)
    } catch (error: any) {
      addNotification("error", error.message || "Generative fill request failed.")
    } finally {
      stopLoading()
    }
  }

  const handleGenerateImage = async () => {
    if (!imageGenConfig.prompt) {
      addNotification("warning", "Please enter a prompt.")
      return
    }

    startLoading("Generating image with Gemini...")

    try {
      const response = await fetch("/api/gemini/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: imageGenConfig.prompt,
          aspectRatio: imageGenConfig.aspectRatio,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate image")
      }

      const newImage = await imageFromBase64(data.imageDataUrl)
      addLayer(newImage, `AI: ${imageGenConfig.prompt.substring(0, 20)}...`)
      addNotification("success", "Image generated successfully.")
    } catch (error: any) {
      addNotification("error", error.message || "Image generation failed.")
    } finally {
      stopLoading()
    }
  }

  const handleRemoveBackground = async () => {
    const baseLayer = layers[0]
    if (!baseLayer) {
      addNotification("error", "No image loaded.")
      return
    }

    startLoading("Removing background with AI...")
    const imageDataUrl = getBase64FromImage(baseLayer.image)

    try {
      const response = await fetch("/api/gemini/remove-background", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to remove background")
      }

      const resultImage = await imageFromBase64(data.imageDataUrl)
      addLayer(resultImage, "Background Removed")
      addNotification("success", "Background removed successfully.")
    } catch (error: any) {
      addNotification("error", error.message || "Background removal failed.")
    } finally {
      stopLoading()
    }
  }

  const handleUpscale = async () => {
    const baseLayer = layers[0]
    if (!baseLayer) {
      addNotification("warning", "Please select a layer first.")
      return
    }

    startLoading("Upscaling image with AI...")
    const imageDataUrl = getBase64FromImage(baseLayer.image)

    try {
      const response = await fetch("/api/gemini/upscale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to upscale image")
      }

      const upscaledImage = await imageFromBase64(data.imageDataUrl)
      addLayer(upscaledImage, `${baseLayer.name} (Upscaled)`)
      addNotification("success", "Image upscaled successfully.")
    } catch (error: any) {
      addNotification("error", error.message || "Image upscaling failed.")
    } finally {
      stopLoading()
    }
  }

  return (
    <div className="w-80 bg-[#1a1a1a] border-l border-[#333] overflow-y-auto">
      <Tabs defaultValue="tools" className="w-full">
        <TabsList className="w-full grid grid-cols-3 bg-[#2a2a2a]">
          <TabsTrigger value="tools">Tools</TabsTrigger>
          <TabsTrigger value="layers">Layers</TabsTrigger>
          <TabsTrigger value="ai">AI Actions</TabsTrigger>
        </TabsList>

        <TabsContent value="tools" className="p-4 space-y-4">
          {activeTool === "brush" && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white">Brush Settings</h3>
              <div className="space-y-2">
                <Label>Size: {brushConfig.size}px</Label>
                <Slider
                  value={[brushConfig.size]}
                  onValueChange={([size]) => setBrushConfig({ size })}
                  min={1}
                  max={100}
                  step={1}
                />
              </div>
              <div className="space-y-2">
                <Label>Hardness: {Math.round(brushConfig.hardness * 100)}%</Label>
                <Slider
                  value={[brushConfig.hardness * 100]}
                  onValueChange={([hardness]) => setBrushConfig({ hardness: hardness / 100 })}
                  min={0}
                  max={100}
                  step={1}
                />
              </div>
              <div className="space-y-2">
                <Label>Opacity: {Math.round(brushConfig.opacity * 100)}%</Label>
                <Slider
                  value={[brushConfig.opacity * 100]}
                  onValueChange={([opacity]) => setBrushConfig({ opacity: opacity / 100 })}
                  min={0}
                  max={100}
                  step={1}
                />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <Input
                  type="color"
                  value={brushConfig.color}
                  onChange={(e) => setBrushConfig({ color: e.target.value })}
                />
              </div>
            </div>
          )}

          {activeTool === "text" && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white">Text Editing</h3>
              <Button onClick={handleDetectText} className="w-full">
                Detect Text Regions
              </Button>
              {textEditConfig.detectedRegions.length > 0 && (
                <p className="text-sm text-gray-400">Found {textEditConfig.detectedRegions.length} text region(s)</p>
              )}
            </div>
          )}

          {(activeTool === "object-removal" || activeTool === "object-fill") && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white">Generative Fill</h3>
              <Input
                placeholder="Describe what to fill..."
                value={generativeFillPrompt}
                onChange={(e) => setGenerativeFillPrompt(e.target.value)}
              />
              <Button onClick={handleGenerativeFill} className="w-full">
                Apply Generative Fill
              </Button>
            </div>
          )}

          {activeTool === "prompt-to-image" && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white">Generate Image</h3>
              <div className="space-y-2">
                <Label>Prompt</Label>
                <Input
                  placeholder="Describe the image..."
                  value={imageGenConfig.prompt}
                  onChange={(e) => setImageGenConfig({ prompt: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Aspect Ratio</Label>
                <Select
                  value={imageGenConfig.aspectRatio}
                  onValueChange={(value: any) => setImageGenConfig({ aspectRatio: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1:1">1:1 (Square)</SelectItem>
                    <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                    <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
                    <SelectItem value="4:3">4:3 (Standard)</SelectItem>
                    <SelectItem value="3:4">3:4 (Portrait)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleGenerateImage} className="w-full">
                Generate Image
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="layers" className="p-4 space-y-2">
          <h3 className="text-sm font-semibold text-white mb-2">Layers</h3>
          {layers.map((layer) => (
            <div
              key={layer.id}
              className="flex items-center gap-2 p-2 bg-[#2a2a2a] rounded-md hover:bg-[#333] cursor-pointer"
            >
              <img
                src={layer.thumbnail || "/placeholder.svg"}
                alt={layer.name}
                className="w-12 h-12 object-cover rounded"
              />
              <span className="text-sm text-white flex-1 truncate">{layer.name}</span>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="ai" className="p-4 space-y-3">
          <h3 className="text-sm font-semibold text-white mb-2">AI Actions</h3>
          <Button onClick={handleRemoveBackground} className="w-full bg-transparent" variant="outline">
            Remove Background
          </Button>
          <Button onClick={handleUpscale} className="w-full bg-transparent" variant="outline">
            Upscale Image
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  )
}
