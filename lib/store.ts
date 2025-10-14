import { create } from "zustand"
import type {
  Layer,
  ToolType,
  TextEditConfig,
  TextStyle,
  SelectionState,
  Bounds,
  Point,
  Notification,
  BrushConfig,
  ImageGenerationConfig,
  HistoryState,
} from "./types"

const DEFAULT_TEXT_STYLE: TextStyle = {
  color: "#000000",
  fontSize: 24,
  fontFamily: "sans-serif",
  fontWeight: "normal",
  fontStyle: "normal",
  rotation: 0,
}

const DEFAULT_BRUSH_CONFIG: BrushConfig = {
  size: 20,
  hardness: 0.8,
  opacity: 1.0,
  color: "#000000",
}

const DEFAULT_IMAGE_GEN_CONFIG: ImageGenerationConfig = {
  prompt: "",
  aspectRatio: "1:1",
  numberOfImages: 1,
}

interface EditorState {
  // State
  layers: Layer[]
  activeLayerId: string | null
  activeTool: ToolType
  zoom: number
  panOffset: Point
  textEditConfig: TextEditConfig
  selection: SelectionState
  selectionBounds: Bounds | null
  subjectPolygon: Point[] | null
  notifications: Notification[]
  brushConfig: BrushConfig
  imageGenConfig: ImageGenerationConfig
  history: HistoryState[]
  currentHistoryIndex: number
  isLoading: boolean
  loadingMessage: string
  welcomeScreenVisible: boolean

  // Actions
  setInitialImage: (image: HTMLImageElement) => void
  closeImage: () => void
  addLayer: (image: HTMLImageElement, name: string) => void
  setActiveLayerId: (id: string | null) => void
  setActiveTool: (tool: ToolType) => void
  setZoom: (zoom: number) => void
  setPanOffset: (offset: Point) => void
  setTextConfig: (config: Partial<TextEditConfig>) => void
  setBrushConfig: (config: Partial<BrushConfig>) => void
  setImageGenConfig: (config: Partial<ImageGenerationConfig>) => void
  setSelectionState: (updater: (state: SelectionState) => Partial<SelectionState>) => void
  setSelectionBounds: (bounds: Bounds | null) => void
  setSubjectPolygon: (polygon: Point[] | null) => void
  addNotification: (type: Notification["type"], message: string) => void
  removeNotification: (id: number) => void
  startLoading: (message: string) => void
  stopLoading: () => void
  undo: () => void
  redo: () => void
  pushHistory: (actionName: string) => void
  setWelcomeScreenVisible: (visible: boolean) => void
}

function createThumbnail(image: HTMLImageElement, size = 64): string {
  const canvas = document.createElement("canvas")
  const aspect = image.naturalWidth / image.naturalHeight
  canvas.width = size
  canvas.height = size / aspect
  if (aspect < 1) {
    canvas.width = size * aspect
    canvas.height = size
  }
  const ctx = canvas.getContext("2d")!
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL("image/jpeg")
}

export const useEditorStore = create<EditorState>((set, get) => ({
  // Initial state
  layers: [],
  activeLayerId: null,
  activeTool: "selection",
  zoom: 1,
  panOffset: { x: 0, y: 0 },
  textEditConfig: {
    detectedRegions: [],
    selectedRegion: null,
    originalText: "",
    newText: "",
    preserveStyle: true,
    customStyle: DEFAULT_TEXT_STYLE,
  },
  selection: { isSelecting: false },
  selectionBounds: null,
  subjectPolygon: null,
  notifications: [],
  brushConfig: DEFAULT_BRUSH_CONFIG,
  imageGenConfig: DEFAULT_IMAGE_GEN_CONFIG,
  history: [],
  currentHistoryIndex: -1,
  isLoading: false,
  loadingMessage: "",
  welcomeScreenVisible: true,

  // Actions
  setInitialImage: (image) => {
    const baseLayer: Layer = {
      id: `layer-${Date.now()}`,
      name: "Background",
      image,
      thumbnail: createThumbnail(image),
      isVisible: true,
      opacity: 1,
      blendMode: "source-over",
    }
    set({
      layers: [baseLayer],
      activeLayerId: baseLayer.id,
      history: [
        {
          layers: [baseLayer],
          actionName: "Initial Image",
          timestamp: Date.now(),
        },
      ],
      currentHistoryIndex: 0,
    })
  },

  closeImage: () => {
    set({
      layers: [],
      activeLayerId: null,
      textEditConfig: {
        detectedRegions: [],
        selectedRegion: null,
        originalText: "",
        newText: "",
        preserveStyle: true,
        customStyle: DEFAULT_TEXT_STYLE,
      },
      selection: { isSelecting: false },
      selectionBounds: null,
      subjectPolygon: null,
      zoom: 1,
      panOffset: { x: 0, y: 0 },
      activeTool: "selection",
      history: [],
      currentHistoryIndex: -1,
      welcomeScreenVisible: true,
    })
  },

  addLayer: (image, name) => {
    const newLayer: Layer = {
      id: `layer-${Date.now()}`,
      name,
      image,
      thumbnail: createThumbnail(image),
      isVisible: true,
      opacity: 1,
      blendMode: "source-over",
    }
    const currentLayers = get().layers
    const newLayers = [...currentLayers, newLayer]
    set({
      layers: newLayers,
      activeLayerId: newLayer.id,
    })
    get().pushHistory(name)
  },

  setActiveLayerId: (id) => set({ activeLayerId: id }),

  setActiveTool: (tool) =>
    set({
      activeTool: tool,
      selectionBounds: null,
      selection: { isSelecting: false },
      textEditConfig:
        tool !== "text"
          ? {
              ...get().textEditConfig,
              selectedRegion: null,
            }
          : get().textEditConfig,
    }),

  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(zoom, 10)) }),

  setPanOffset: (offset) => set({ panOffset: offset }),

  setTextConfig: (config) =>
    set({
      textEditConfig: { ...get().textEditConfig, ...config },
    }),

  setBrushConfig: (config) =>
    set({
      brushConfig: { ...get().brushConfig, ...config },
    }),

  setImageGenConfig: (config) =>
    set({
      imageGenConfig: { ...get().imageGenConfig, ...config },
    }),

  setSelectionState: (updater) =>
    set({
      selection: { ...get().selection, ...updater(get().selection) },
    }),

  setSelectionBounds: (bounds) =>
    set({
      selectionBounds: bounds,
      subjectPolygon: bounds ? null : get().subjectPolygon,
    }),

  setSubjectPolygon: (polygon) => set({ subjectPolygon: polygon }),

  addNotification: (type, message) => {
    const newNotification: Notification = {
      id: Date.now(),
      type,
      message,
    }
    set({ notifications: [...get().notifications, newNotification] })
    setTimeout(() => {
      get().removeNotification(newNotification.id)
    }, 5000)
  },

  removeNotification: (id) =>
    set({
      notifications: get().notifications.filter((n) => n.id !== id),
    }),

  startLoading: (message) => set({ isLoading: true, loadingMessage: message }),

  stopLoading: () => set({ isLoading: false, loadingMessage: "" }),

  pushHistory: (actionName) => {
    const { layers, history, currentHistoryIndex } = get()
    const newHistory = history.slice(0, currentHistoryIndex + 1)
    newHistory.push({
      layers: layers.map((l) => ({ ...l })),
      actionName,
      timestamp: Date.now(),
    })
    set({
      history: newHistory,
      currentHistoryIndex: newHistory.length - 1,
    })
  },

  undo: () => {
    const { history, currentHistoryIndex } = get()
    if (currentHistoryIndex > 0) {
      const newIndex = currentHistoryIndex - 1
      const state = history[newIndex]
      set({
        layers: state.layers.map((l) => ({ ...l })),
        currentHistoryIndex: newIndex,
      })
      get().addNotification("info", `Undo: ${state.actionName}`)
    }
  },

  redo: () => {
    const { history, currentHistoryIndex } = get()
    if (currentHistoryIndex < history.length - 1) {
      const newIndex = currentHistoryIndex + 1
      const state = history[newIndex]
      set({
        layers: state.layers.map((l) => ({ ...l })),
        currentHistoryIndex: newIndex,
      })
      get().addNotification("info", `Redo: ${state.actionName}`)
    }
  },

  setWelcomeScreenVisible: (visible) => set({ welcomeScreenVisible: visible }),
}))
