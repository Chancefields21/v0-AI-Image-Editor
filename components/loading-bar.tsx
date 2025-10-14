"use client"

import { useEditorStore } from "@/lib/store"

export function LoadingBar() {
  const isLoading = useEditorStore((state) => state.isLoading)
  const loadingMessage = useEditorStore((state) => state.loadingMessage)

  if (!isLoading) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      <div className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 animate-pulse" />
      {loadingMessage && <div className="bg-black/80 text-white text-sm px-4 py-2 text-center">{loadingMessage}</div>}
    </div>
  )
}
