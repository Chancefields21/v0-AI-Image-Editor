"use client"

import type React from "react"

import { useRef } from "react"
import { useEditorStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

export function WelcomeScreen() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const setInitialImage = useEditorStore((state) => state.setInitialImage)
  const setWelcomeScreenVisible = useEditorStore((state) => state.setWelcomeScreenVisible)
  const addNotification = useEditorStore((state) => state.addNotification)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith("image/")) {
        addNotification("error", "Please upload a valid image file.")
        return
      }

      const reader = new FileReader()
      reader.onload = (event) => {
        const img = new Image()
        img.onload = () => {
          setInitialImage(img)
          setWelcomeScreenVisible(false)
        }
        img.onerror = () => {
          addNotification("error", "Could not load the image file.")
        }
        img.src = event.target?.result as string
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl bg-[#1a1a1a] rounded-2xl border-2 border-[#FFD700] shadow-[0_0_40px_rgba(255,215,0,0.3)] p-8">
        <button
          onClick={() => setWelcomeScreenVisible(false)}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Vision Vault Studio</h1>
            <p className="text-gray-400">Unleash creativity with intelligent tools.</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">Start a New Project</h2>
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            >
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              New from File
            </Button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">Recent Editing</h2>
            <p className="text-sm text-gray-500">No recent projects</p>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 text-sm text-gray-400">
          <input type="checkbox" id="showAtStartup" className="rounded" />
          <label htmlFor="showAtStartup">Show this screen at startup</label>
        </div>
      </div>
    </div>
  )
}
