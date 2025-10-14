export type ToolType =
  | "selection"
  | "selection-lasso"
  | "selection-wand"
  | "crop"
  | "brush"
  | "text"
  | "object-removal"
  | "object-fill"
  | "upscale"
  | "content-to-path"
  | "image-generation"
  | "background-removal"
  | "prompt-to-image"

export interface Point {
  x: number
  y: number
}

export interface Bounds {
  x: number
  y: number
  width: number
  height: number
}

export interface TextStyle {
  color: string
  fontSize: number
  fontFamily: string
  fontWeight: string
  fontStyle: string
  rotation: number
  textAlign?: "left" | "center" | "right"
}

export interface TextRegion {
  id: string
  text: string
  quad: Point[]
  bounds: Bounds
  style: TextStyle
  confidence: number
}

export type TextBaseline = "top" | "hanging" | "middle" | "alphabetic" | "ideographic" | "bottom"

export interface TextShadow {
  color: string
  offsetX: number
  offsetY: number
  blurRadius: number
}

export interface TextStroke {
  color: string
  width: number
}

export interface EnhancedTextRegion extends TextRegion {
  textBaseline: TextBaseline
  letterSpacing: number
  lineHeight: number
  textShadow?: TextShadow
  textStroke?: TextStroke
  contextualHints: string[]
  semanticRole: "heading" | "body" | "caption" | "logo" | "decorative"
}

export interface Layer {
  id: string
  name: string
  image: HTMLImageElement
  thumbnail: string
  isVisible: boolean
  opacity: number
  blendMode: GlobalCompositeOperation
}

export interface SelectionState {
  isSelecting: boolean
  startPoint?: Point
  endPoint?: Point
}

export interface TextEditConfig {
  detectedRegions: EnhancedTextRegion[]
  selectedRegion: EnhancedTextRegion | null
  originalText: string
  newText: string
  preserveStyle: boolean
  customStyle: TextStyle
}

export interface Notification {
  id: number
  type: "success" | "error" | "warning" | "info"
  message: string
}

export interface MenuItem {
  label: string
  shortcut?: string
  separator?: boolean
  action?: () => void
  items?: MenuItem[]
  disabled?: boolean
}

export interface OptimalTextParams {
  optimalText: string
  optimalStyle: Partial<Pick<TextStyle, "fontSize">>
  justification: "left" | "center" | "right"
}

export interface DropShadowEffect {
  type: "drop-shadow"
  color: string
  offsetX: number
  offsetY: number
  blur: number
}

export interface GlowEffect {
  type: "glow"
  color: string
  blur: number
  intensity: number
}

export type Effect = DropShadowEffect | GlowEffect

export interface BrushConfig {
  size: number
  hardness: number
  opacity: number
  color: string
}

export interface ImageGenerationConfig {
  prompt: string
  aspectRatio: "1:1" | "16:9" | "9:16" | "4:3" | "3:4"
  numberOfImages: number
}

export interface HistoryState {
  layers: Layer[]
  actionName: string
  timestamp: number
}
