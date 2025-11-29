export type ImageStatus =
  | 'waiting'
  | 'enhancing'
  | 'removing'
  | 'done'
  | 'error';

export type ImageState = {
  id: string;
  file: File;
  previewUrl: string;
  status: ImageStatus;
  progress: number;
  processedUrl: string | null;
  error?: string | null;
};
