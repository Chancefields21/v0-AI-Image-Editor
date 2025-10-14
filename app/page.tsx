"use client"

import { useEffect } from "react"
import { useEditorStore } from "@/lib/store"
import { TopMenu } from "@/components/top-menu"
import { Toolbar } from "@/components/toolbar"
import { CanvasWorkspace } from "@/components/canvas-workspace"
import { RightPanel } from "@/components/right-panel"
import { WelcomeScreen } from "@/components/welcome-screen"
import { Notifications } from "@/components/notifications"
import { LoadingBar } from "@/components/loading-bar"

export default function Page() {
  const welcomeScreenVisible = useEditorStore((state) => state.welcomeScreenVisible)
  const layers = useEditorStore((state) => state.layers)
  const undo = useEditorStore((state) => state.undo)
  const redo = useEditorStore((state) => state.redo)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        return
      }

      const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0
      const modifierKey = isMac ? e.metaKey : e.ctrlKey

      if (modifierKey) {
        if (e.key === "z") {
          e.preventDefault()
          if (e.shiftKey) {
            redo()
          } else {
            undo()
          }
        } else if (e.key === "y") {
          e.preventDefault()
          redo()
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [undo, redo])

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#2a2a2a] text-gray-200 font-sans flex flex-col">
      <LoadingBar />
      <TopMenu />
      <main className="flex flex-1 overflow-hidden">
        <Toolbar />
        <CanvasWorkspace />
        <RightPanel />
      </main>
      {welcomeScreenVisible && layers.length === 0 && <WelcomeScreen />}
      <Notifications />
    </div>
  )
}
