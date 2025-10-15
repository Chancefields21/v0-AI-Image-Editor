import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Based on lib/types.ts
export interface Point { x: number; y: number; }
export interface Bounds { x: number; y: number; width: number; height: number; }
export interface TextRegion {
  bounds: Bounds;
  text: string;
}
export interface EnhancedTextRegion extends TextRegion {
  textBaseline: TextBaseline;
  letterSpacing: number;
  lineHeight: number;
  textShadow?: TextShadow;
  textStroke?: TextStroke;
  contextualHints: string[];
  semanticRole: 'heading' | 'body' | 'caption' | 'logo' | 'decorative';
}
export interface TextShadow {
  color: string;
  offsetX: number;
  offsetY: number;
  blur: number;
}
export interface TextStroke {
  color: string;
  width: number;
}
export type TextBaseline = 'top' | 'hanging' | 'middle' | 'alphabetic' | 'ideographic' | 'bottom';


@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = '/api/gemini'; // Using proxy

  detectText(imageDataUrl: string): Observable<{ regions: EnhancedTextRegion[] }> {
    return this.http.post<{ regions: EnhancedTextRegion[] }>(`${this.baseUrl}/detect-text`, { imageDataUrl });
  }

  optimizeText(imageDataUrl: string, regions: EnhancedTextRegion[]): Observable<{ regions: EnhancedTextRegion[] }> {
    return this.http.post<{ regions: EnhancedTextRegion[] }>(`${this.baseUrl}/optimize-text`, { imageDataUrl, regions });
  }

  generatePatch(imageDataUrl: string, maskDataUrl: string): Observable<{ patchDataUrl: string }> {
    return this.http.post<{ patchDataUrl: string }>(`${this.baseUrl}/generate-patch`, { imageDataUrl, maskDataUrl });
  }

  generateImage(prompt: string, width: number, height: number): Observable<{ imageDataUrl: string }> {
    return this.http.post<{ imageDataUrl:string }>(`${this.baseUrl}/generate-image`, { prompt, width, height });
  }

  removeBackground(imageDataUrl: string): Observable<{ imageDataUrl: string }> {
    return this.http.post<{ imageDataUrl: string }>(`${this.baseUrl}/remove-background`, { imageDataUrl });
  }

  upscale(imageDataUrl: string): Observable<{ imageDataUrl: string }> {
    return this.http.post<{ imageDataUrl: string }>(`${this.baseUrl}/upscale`, { imageDataUrl });
  }

  selectSubject(imageDataUrl: string): Observable<{ maskDataUrl: string }> {
    return this.http.post<{ maskDataUrl: string }>(`${this.baseUrl}/select-subject`, { imageDataUrl });
  }
}