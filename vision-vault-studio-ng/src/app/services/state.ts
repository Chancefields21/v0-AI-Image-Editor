import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Point } from './api.service';

// Based on ARCHITECTURE.md and lib/types.ts
export type ToolType = "selection" | "crop" | "brush" | "text"; // Add other tools as needed
export interface Layer {
  id: string;
  name: string;
  image: HTMLImageElement;
  thumbnail: string;
  isVisible: boolean;
  opacity: number;
  blendMode: GlobalCompositeOperation;
}
export interface BrushConfig { /* ... */ }
export interface ImageGenerationConfig { /* ... */ }
export interface SelectionState { /* ... */ }
export interface Bounds { x: number; y: number; width: number; height: number; }
export interface TextEditConfig { /* ... */ }
export interface Notification { /* ... */ }
export interface HistoryState { /* ... */ }


export interface EditorState {
  layers: Layer[];
  activeLayerId: string | null;
  activeTool: ToolType;
  brushConfig: BrushConfig | null;
  imageGenConfig: ImageGenerationConfig | null;
  zoom: number;
  panOffset: Point;
  selection: SelectionState | null;
  selectionBounds: Bounds | null;
  subjectPolygon: Point[] | null;
  textEditConfig: TextEditConfig | null;
  notifications: Notification[];
  isLoading: boolean;
  loadingMessage: string;
  history: HistoryState[];
  currentHistoryIndex: number;
}

const initialState: EditorState = {
  layers: [],
  activeLayerId: null,
  activeTool: 'selection',
  brushConfig: null,
  imageGenConfig: null,
  zoom: 1,
  panOffset: { x: 0, y: 0 },
  selection: null,
  selectionBounds: null,
  subjectPolygon: null,
  textEditConfig: null,
  notifications: [],
  isLoading: false,
  loadingMessage: '',
  history: [],
  currentHistoryIndex: -1,
};

@Injectable({
  providedIn: 'root'
})
export class StateService {
  private readonly state = new BehaviorSubject<EditorState>(initialState);

  // Selectors
  readonly layers$ = this.state.select(s => s.layers);
  readonly activeLayerId$ = this.state.select(s => s.activeLayerId);
  readonly activeTool$ = this.state.select(s => s.activeTool);
  readonly zoom$ = this.state.select(s => s.zoom);
  readonly panOffset$ = this.state.select(s => s.panOffset);
  readonly isLoading$ = this.state.select(s => s.isLoading);
  readonly loadingMessage$ = this.state.select(s => s.loadingMessage);

  // Actions
  setState(updater: (state: EditorState) => EditorState) {
    this.state.next(updater(this.state.value));
  }

  setActiveTool(tool: ToolType) {
    this.setState(state => ({ ...state, activeTool: tool }));
  }

  setInitialImage(image: HTMLImageElement) {
    const newLayer: Layer = {
      id: crypto.randomUUID(),
      name: 'Background',
      image,
      thumbnail: image.src, // Or create a real thumbnail
      isVisible: true,
      opacity: 1,
      blendMode: 'normal',
    };
    this.setState(state => ({
      ...state,
      layers: [newLayer],
      activeLayerId: newLayer.id,
    }));
  }

  // ... other actions from EditorStore
}

// Add select operator to BehaviorSubject prototype
BehaviorSubject.prototype.select = function(keyOrMapper) {
  const source = this;
  return new Observable(observer => {
    let currentValue;
    const subscription = source.subscribe(state => {
      const nextValue = typeof keyOrMapper === 'function' ? keyOrMapper(state) : state[keyOrMapper];
      if (currentValue !== nextValue) {
        currentValue = nextValue;
        observer.next(currentValue);
      }
    });
    return () => subscription.unsubscribe();
  });
}

declare module 'rxjs' {
  interface BehaviorSubject<T> {
    select<K extends keyof T>(key: K): Observable<T[K]>;
    select<R>(mapper: (state: T) => R): Observable<R>;
  }
}