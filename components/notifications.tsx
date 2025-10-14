"use client"

import { useEditorStore } from "@/lib/store"
import { X } from "lucide-react"

export function Notifications() {
  const notifications = useEditorStore((state) => state.notifications)
  const removeNotification = useEditorStore((state) => state.removeNotification)

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg backdrop-blur-sm border ${
            notification.type === "success"
              ? "bg-green-500/90 border-green-400 text-white"
              : notification.type === "error"
                ? "bg-red-500/90 border-red-400 text-white"
                : notification.type === "warning"
                  ? "bg-yellow-500/90 border-yellow-400 text-white"
                  : "bg-blue-500/90 border-blue-400 text-white"
          }`}
        >
          <span className="flex-1 text-sm font-medium">{notification.message}</span>
          <button onClick={() => removeNotification(notification.id)} className="hover:opacity-70 transition-opacity">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
