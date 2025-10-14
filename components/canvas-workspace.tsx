"use client"

import type React from "react"

import { useRef, useEffect, useState, useCallback } from "react"
import { useEditorStore } from "@/lib/store"
import type { Point } from "@/lib/types"

export function CanvasWorkspace() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const overlayRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const layers = useEditorStore((state) => state.layers)
  const activeTool = useEditorStore((state) => state.activeTool)
  const zoom = useEditorStore((state) => state.zoom)
  const panOffset = useEditorStore((state) => state.panOffset)
  const selection = useEditorStore((state) => state.selection)
  const selectionBounds = useEditorStore((state) => state.selectionBounds)
  const subjectPolygon = useEditorStore((state) => state.subjectPolygon)
  const setSelectionState = useEditorStore((state) => state.setSelectionState)
  const setSelectionBounds = useEditorStore((state) => state.setSelectionBounds)
  const setPanOffset = useEditorStore((state) => state.setPanOffset)

  const [isPanning, setIsPanning] = useState(false)
  const [lastMousePos, setLastMousePos] = useState<Point>({ x: 0, y: 0 })

  // Render main canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || layers.length === 0) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const baseLayer = layers[0]
    canvas.width = baseLayer.image.naturalWidth
    canvas.height = baseLayer.image.naturalHeight

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    layers.forEach((layer) => {
      if (layer.isVisible) {
        ctx.globalAlpha = layer.opacity
        ctx.globalCompositeOperation = layer.blendMode
        ctx.drawImage(layer.image, 0, 0)
      }
    })

    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = "source-over"
  }, [layers])

  // Render overlay (selection, subject polygon)
  useEffect(() => {
    const overlay = overlayRef.current
    const canvas = canvasRef.current
    if (!overlay || !canvas) return

    const ctx = overlay.getContext("2d")
    if (!ctx) return

    overlay.width = canvas.width
    overlay.height = canvas.height

    ctx.clearRect(0, 0, overlay.width, overlay.height)

    // Draw selection rectangle
    if (selection.isSelecting && selection.startPoint && selection.endPoint) {
      const x = Math.min(selection.startPoint.x, selection.endPoint.x)
      const y = Math.min(selection.startPoint.y, selection.endPoint.y)
      const width = Math.abs(selection.endPoint.x - selection.startPoint.x)
      const height = Math.abs(selection.endPoint.y - selection.startPoint.y)

      ctx.strokeStyle = "#FFD700"
      ctx.lineWidth = 2 / zoom
      ctx.setLineDash([5 / zoom, 5 / zoom])
      ctx.strokeRect(x, y, width, height)
      ctx.setLineDash([])
    }

    // Draw selection bounds
    if (selectionBounds) {
      ctx.strokeStyle = "#FFD700"
      ctx.lineWidth = 2 / zoom
      ctx.setLineDash([5 / zoom, 5 / zoom])
      ctx.strokeRect(selectionBounds.x, selectionBounds.y, selectionBounds.width, selectionBounds.height)
      ctx.setLineDash([])
    }

    // Draw subject polygon
    if (subjectPolygon && subjectPolygon.length > 0) {
      ctx.strokeStyle = "#FFD700"
      ctx.lineWidth = 2 / zoom
      ctx.setLineDash([5 / zoom, 5 / zoom])
      ctx.beginPath()
      ctx.moveTo(subjectPolygon[0].x, subjectPolygon[0].y)
      for (let i = 1; i < subjectPolygon.length; i++) {
        ctx.lineTo(subjectPolygon[i].x, subjectPolygon[i].y)
      }
      ctx.closePath()
      ctx.stroke()
      ctx.setLineDash([])
    }
  }, [selection, selectionBounds, subjectPolygon, zoom])

  const getCanvasCoordinates = useCallback(
    (clientX: number, clientY: number): Point => {
      const canvas = canvasRef.current
      if (!canvas) return { x: 0, y: 0 }

      const rect = canvas.getBoundingClientRect()
      const x = (clientX - rect.left - panOffset.x) / zoom
      const y = (clientY - rect.top - panOffset.y) / zoom

      return { x, y }
    },
    [zoom, panOffset],
  )

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
      // Middle mouse or Shift+Left mouse for panning
      setIsPanning(true)
      setLastMousePos({ x: e.clientX, y: e.clientY })
      return
    }

    if (activeTool === "selection" && e.button === 0) {
      const point = getCanvasCoordinates(e.clientX, e.clientY)
      setSelectionState(() => ({
        isSelecting: true,
        startPoint: point,
        endPoint: point,
      }))
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      const dx = e.clientX - lastMousePos.x
      const dy = e.clientY - lastMousePos.y
      setPanOffset({ x: panOffset.x + dx, y: panOffset.y + dy })
      setLastMousePos({ x: e.clientX, y: e.clientY })
      return
    }

    if (selection.isSelecting && activeTool === "selection") {
      const point = getCanvasCoordinates(e.clientX, e.clientY)
      setSelectionState((state) => ({ endPoint: point }))
    }
  }

  const handleMouseUp = () => {
    if (isPanning) {
      setIsPanning(false)
      return
    }

    if (selection.isSelecting && selection.startPoint && selection.endPoint) {
      const x = Math.min(selection.startPoint.x, selection.endPoint.x)
      const y = Math.min(selection.startPoint.y, selection.endPoint.y)
      const width = Math.abs(selection.endPoint.x - selection.startPoint.x)
      const height = Math.abs(selection.endPoint.y - selection.startPoint.y)

      if (width > 5 && height > 5) {
        setSelectionBounds({ x, y, width, height })
      }

      setSelectionState(() => ({ isSelecting: false }))
    }
  }

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    const newZoom = Math.max(0.1, Math.min(zoom * delta, 10))
    useEditorStore.getState().setZoom(newZoom)
  }

  const canvasTransform = `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-[#2a2a2a] overflow-hidden relative"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      style={{
        cursor: isPanning
          ? "grabbing"
          : activeTool === "selection"
            ? "crosshair"
            : activeTool === "text"
              ? "text"
              : "default",
      }}
    >
      <div
        className="absolute top-1/2 left-1/2"
        style={{
          transform: `translate(-50%, -50%) ${canvasTransform}`,
          transformOrigin: "center",
        }}
      >
        <div className="relative">
          <canvas ref={canvasRef} className="block shadow-2xl" />
          <canvas ref={overlayRef} className="absolute top-0 left-0 pointer-events-none" />
        </div>
      </div>
    </div>
  )
}
