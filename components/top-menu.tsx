"use client"

import { useEditorStore } from "@/lib/store"
import { Button } from "@/components/ui/button"

export function TopMenu() {
  const layers = useEditorStore((state) => state.layers)
  const closeImage = useEditorStore((state) => state.closeImage)
  const undo = useEditorStore((state) => state.undo)
  const redo = useEditorStore((state) => state.redo)
  const history = useEditorStore((state) => state.history)
  const currentHistoryIndex = useEditorStore((state) => state.currentHistoryIndex)

  const canUndo = currentHistoryIndex > 0
  const canRedo = currentHistoryIndex < history.length - 1

  return (
    <div className="h-14 bg-[#1a1a1a] border-b border-[#333] flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <span className="text-white font-semibold">Vision Vault Studio</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={undo}
            disabled={!canUndo}
            className="text-gray-400 hover:text-white"
          >
            Undo
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={redo}
            disabled={!canRedo}
            className="text-gray-400 hover:text-white"
          >
            Redo
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {layers.length > 0 && (
          <Button variant="ghost" size="sm" onClick={closeImage} className="text-gray-400 hover:text-white">
            Close Project
          </Button>
        )}
      </div>
    </div>
  )
}
