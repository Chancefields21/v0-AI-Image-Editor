# Vision Vault Studio - Architecture Documentation

## Project Structure

\`\`\`
vision-vault-studio/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes (Server-side)
│   │   └── gemini/              # Gemini AI endpoints
│   │       ├── detect-text/     # Text detection & analysis
│   │       ├── optimize-text/   # Text layout optimization
│   │       ├── generate-patch/  # Background patch generation
│   │       ├── generate-image/  # Image generation from prompts
│   │       ├── remove-background/ # Background removal
│   │       ├── upscale/         # Image upscaling
│   │       └── select-subject/  # Subject detection
│   ├── globals.css              # Global styles & CSS variables
│   ├── layout.tsx               # Root layout with fonts
│   └── page.tsx                 # Main application page
│
├── components/                   # React Components
│   ├── ui/                      # shadcn/ui components (75+ components)
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   ├── canvas-workspace.tsx     # Main canvas with rendering logic
│   ├── toolbar.tsx              # Left sidebar with tools
│   ├── right-panel.tsx          # Right sidebar with settings
│   ├── top-menu.tsx             # Top menu bar
│   ├── welcome-screen.tsx       # Initial welcome dialog
│   ├── notifications.tsx        # Toast notifications
│   ├── loading-bar.tsx          # Loading indicator
│   └── theme-provider.tsx       # Theme context provider
│
├── lib/                         # Shared Logic & Utilities
│   ├── utils/                   # Utility functions
│   │   ├── canvas-text-utils.ts # Text rendering on canvas
│   │   ├── geometry-utils.ts    # Geometric calculations
│   │   └── image-utils.ts       # Image manipulation helpers
│   ├── store.ts                 # Zustand global state
│   ├── types.ts                 # TypeScript type definitions
│   ├── utils.ts                 # General utilities (cn)
│   └── cn.ts                    # Class name utility
│
├── hooks/                       # Custom React Hooks
│   ├── use-mobile.ts           # Mobile detection hook
│   └── use-toast.ts            # Toast notification hook
│
├── public/                      # Static Assets
│   ├── placeholder.svg
│   └── ...
│
├── .env.example                 # Environment variables template
├── .env.local                   # Local environment variables (gitignored)
├── components.json              # shadcn/ui configuration
├── next.config.mjs              # Next.js configuration
├── package.json                 # Dependencies & scripts
├── postcss.config.mjs           # PostCSS configuration
├── tailwind.config.js           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
└── README.md                    # Project documentation
\`\`\`

## State Management Architecture

### Zustand Store (`lib/store.ts`)

The application uses a single Zustand store for all global state management. This provides:

- **Simple API**: No boilerplate, just hooks
- **Performance**: Automatic re-render optimization
- **TypeScript**: Full type safety
- **DevTools**: Redux DevTools integration

#### Store Structure

\`\`\`typescript
interface EditorStore {
  // Layer Management
  layers: Layer[]
  activeLayerId: string | null
  
  // Tool State
  activeTool: ToolType
  brushConfig: BrushConfig
  imageGenConfig: ImageGenerationConfig
  
  // Canvas State
  zoom: number
  panOffset: Point
  
  // Selection State
  selection: SelectionState
  selectionBounds: Bounds | null
  subjectPolygon: Point[] | null
  
  // Text Editing
  textEditConfig: TextEditConfig
  
  // UI State
  notifications: Notification[]
  isLoading: boolean
  loadingMessage: string
  
  // History
  history: HistoryState[]
  currentHistoryIndex: number
  
  // Actions
  setInitialImage: (image: HTMLImageElement) => void
  addLayer: (image: HTMLImageElement, name: string) => void
  setActiveTool: (tool: ToolType) => void
  detectAndAnalyzeText: () => Promise<void>
  applyTextReplacement: () => Promise<void>
  performGenerativeFill: (prompt: string) => Promise<void>
  removeBackground: () => Promise<void>
  upscaleImage: () => Promise<void>
  undo: () => void
  redo: () => void
  // ... more actions
}
\`\`\`

## Component Architecture

### Smart vs Presentational Components

#### Smart Components (Container Components)
- `app/page.tsx` - Main application orchestrator
- `components/canvas-workspace.tsx` - Canvas logic & rendering
- `components/toolbar.tsx` - Tool selection & state
- `components/right-panel.tsx` - Settings & AI actions

**Characteristics:**
- Connect to Zustand store
- Handle business logic
- Manage side effects
- Coordinate child components

#### Presentational Components
- `components/ui/*` - All shadcn/ui components
- `components/welcome-screen.tsx` - Pure UI
- `components/notifications.tsx` - Display only
- `components/loading-bar.tsx` - Visual feedback

**Characteristics:**
- Receive data via props
- Emit events via callbacks
- No direct store access
- Reusable & testable

## API Architecture

### Next.js API Routes

All Gemini AI interactions are handled server-side for security:

\`\`\`typescript
// app/api/gemini/[endpoint]/route.ts
export async function POST(request: NextRequest) {
  // 1. Parse request body
  const { imageDataUrl, prompt } = await request.json()
  
  // 2. Initialize Gemini client (server-side only)
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY })
  
  // 3. Call Gemini API
  const response = await ai.models.generateContent(...)
  
  // 4. Process and return response
  return NextResponse.json({ result })
}
\`\`\`

**Benefits:**
- API key stays server-side
- No CORS issues
- Request validation
- Error handling
- Rate limiting (future)

## Data Flow

### User Interaction Flow

\`\`\`
User Action
    ↓
Component Event Handler
    ↓
Zustand Store Action
    ↓
State Update
    ↓
Component Re-render
\`\`\`

### AI Feature Flow

\`\`\`
User Triggers AI Feature
    ↓
Component calls store action
    ↓
Store action calls API route
    ↓
API route calls Gemini AI
    ↓
Response processed
    ↓
Store state updated
    ↓
UI reflects changes
\`\`\`

## Canvas Rendering

### Multi-Layer Rendering

\`\`\`typescript
// Render all visible layers
for (const layer of layers) {
  if (layer.isVisible) {
    ctx.globalAlpha = layer.opacity
    ctx.globalCompositeOperation = layer.blendMode
    ctx.drawImage(layer.image, 0, 0)
  }
}
\`\`\`

### Overlay Rendering

Separate overlay canvas for:
- Selection rectangles
- Text region highlights
- Subject polygon outlines
- Marching ants animation

### Transform System

\`\`\`typescript
// Canvas transform for zoom & pan
const transform = `translate(${panX}px, ${panY}px) scale(${zoom})`
\`\`\`

## Type System

### Core Types (`lib/types.ts`)

\`\`\`typescript
// Tools
type ToolType = "selection" | "crop" | "brush" | "text" | ...

// Geometry
interface Point { x: number; y: number }
interface Bounds { x: number; y: number; width: number; height: number }

// Layers
interface Layer {
  id: string
  name: string
  image: HTMLImageElement
  thumbnail: string
  isVisible: boolean
  opacity: number
  blendMode: GlobalCompositeOperation
}

// Text
interface EnhancedTextRegion extends TextRegion {
  textBaseline: TextBaseline
  letterSpacing: number
  lineHeight: number
  textShadow?: TextShadow
  textStroke?: TextStroke
  contextualHints: string[]
  semanticRole: "heading" | "body" | "caption" | "logo" | "decorative"
}
\`\`\`

## Performance Optimizations

### React Optimizations
- Zustand's automatic selector optimization
- Canvas rendering only on state changes
- Debounced zoom/pan updates
- Lazy loading of UI components

### Canvas Optimizations
- Offscreen canvas for text rendering
- Cached layer thumbnails
- Efficient transform calculations
- RequestAnimationFrame for animations

### Bundle Optimizations
- Next.js automatic code splitting
- Dynamic imports for heavy components
- Tree-shaking of unused code
- Image optimization with Next.js Image

## Security Considerations

### API Key Protection
- API key stored in environment variables
- Never exposed to client
- All AI calls through API routes

### Input Validation
- File type validation
- Image size limits
- Prompt sanitization
- Error boundaries

## Future Enhancements

### Planned Features
- [ ] Real-time collaboration
- [ ] Cloud storage integration
- [ ] Advanced brush engine
- [ ] Filter effects
- [ ] Animation timeline
- [ ] Plugin system

### Technical Improvements
- [ ] WebGL rendering for performance
- [ ] Web Workers for heavy computations
- [ ] IndexedDB for local storage
- [ ] PWA support
- [ ] Keyboard shortcut customization
- [ ] Accessibility improvements

## Development Guidelines

### Code Style
- Use TypeScript for all files
- Follow React best practices
- Use functional components with hooks
- Prefer composition over inheritance
- Keep components small and focused

### State Management
- Use Zustand for global state
- Use React state for local UI state
- Avoid prop drilling
- Keep actions pure when possible

### Testing Strategy
- Unit tests for utilities
- Integration tests for store actions
- E2E tests for critical flows
- Visual regression tests for UI

### Git Workflow
- Feature branches from main
- Descriptive commit messages
- PR reviews required
- Squash merge to main
