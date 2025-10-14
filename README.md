# Vision Vault Studio (VVS)

An AI-powered image editor built with Next.js, React, and Google Gemini AI. This is a complete conversion from the original Angular application to a modern React/Next.js stack.

## Features

### Core Editing Tools
- **Selection Tools**: Rectangle, Lasso, and Magic Wand selection
- **Crop Tool**: Precise image cropping
- **Brush Tool**: Configurable brush with size, hardness, opacity, and color controls
- **Text Tool**: AI-powered text detection and replacement with style preservation

### AI-Powered Features
- **Text Detection & Analysis**: Detect and analyze text regions with Gemini AI
- **Text Replacement**: Replace text while preserving style and layout
- **Background Removal**: Automatically remove backgrounds from images
- **Image Upscaling**: AI-powered image upscaling for higher resolution
- **Generative Fill**: Fill selected areas with AI-generated content
- **Prompt-to-Image**: Generate images from text descriptions
- **Subject Selection**: Automatically detect and select the main subject

### Layer Management
- Multiple layer support
- Layer visibility and opacity controls
- Blend modes
- Layer thumbnails

### History & Undo/Redo
- Full history tracking
- Unlimited undo/redo
- Keyboard shortcuts (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z)

### Canvas Controls
- Pan and zoom
- Mouse wheel zoom
- Shift+drag or middle-mouse panning

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **UI Library**: React 19
- **State Management**: Zustand
- **Styling**: Tailwind CSS 4
- **AI Integration**: Google Gemini AI (@google/genai)
- **UI Components**: Radix UI primitives
- **Type Safety**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Google Gemini API key

### Installation

1. Clone the repository
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Create a `.env.local` file in the root directory:
   \`\`\`
   API_KEY=your_gemini_api_key_here
   \`\`\`

4. Run the development server:
   \`\`\`bash
   npm run dev
   \`\`\`

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Architecture

### State Management
The application uses Zustand for global state management, providing a simple and performant alternative to Redux. The main store (`lib/store.ts`) manages:
- Layers and active layer
- Active tool and tool configurations
- Canvas zoom and pan
- Selection state
- Text editing configuration
- Notifications and loading state
- History for undo/redo

### API Routes
All Gemini AI interactions are handled through Next.js API routes for security:
- `/api/gemini/detect-text` - Text detection and analysis
- `/api/gemini/optimize-text` - Text layout optimization
- `/api/gemini/generate-patch` - Background patch generation
- `/api/gemini/generate-image` - Image generation from prompts
- `/api/gemini/remove-background` - Background removal
- `/api/gemini/upscale` - Image upscaling
- `/api/gemini/select-subject` - Subject detection

### Component Structure
- `app/page.tsx` - Main application layout
- `components/toolbar.tsx` - Left sidebar with tool selection
- `components/canvas-workspace.tsx` - Main canvas area with rendering logic
- `components/right-panel.tsx` - Right sidebar with tool settings and AI actions
- `components/welcome-screen.tsx` - Initial welcome dialog
- `components/top-menu.tsx` - Top menu bar with undo/redo
- `components/notifications.tsx` - Toast notifications
- `components/loading-bar.tsx` - Loading indicator

## Keyboard Shortcuts

- **Ctrl/Cmd + Z**: Undo
- **Ctrl/Cmd + Shift + Z** or **Ctrl/Cmd + Y**: Redo
- **Shift + Drag**: Pan canvas
- **Mouse Wheel**: Zoom in/out

## Conversion Notes

This application was converted from Angular to React/Next.js with the following changes:

1. **Angular Services → Zustand Store**: All Angular services were converted to a single Zustand store for simpler state management
2. **Angular Signals → React State**: Angular's signal-based reactivity was replaced with Zustand's reactive store
3. **RxJS Observables → Async/Await**: API calls were converted from RxJS observables to async/await with fetch
4. **Angular Components → React Components**: All Angular components were rewritten as React functional components
5. **Angular Templates → JSX**: HTML templates were converted to JSX
6. **Dependency Injection → React Context/Props**: Angular's DI was replaced with React's composition patterns
7. **Angular Directives → React Patterns**: Control flow directives (@if, @for) were replaced with JSX conditionals and map

## License

MIT
