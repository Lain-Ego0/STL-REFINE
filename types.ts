
export type Language = 'en' | 'zh';
export type Theme = 'light' | 'dark';

export interface STLMetadata {
  faceCount: number;
  originalFaceCount: number;
  fileName: string;
  fileSize: string;
  dimensions: {
    x: number;
    y: number;
    z: number;
  };
}

export interface TransformState {
  scale: number;
  rotation: {
    x: number;
    y: number;
    z: number;
  };
}
