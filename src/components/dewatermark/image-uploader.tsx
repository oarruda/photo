'use client';

import { UploadCloud } from 'lucide-react';
import React, { useRef, useState, useCallback } from 'react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

type ImageUploaderProps = {
  onImagesUpload: (files: File[]) => void;
  isProcessing: boolean;
};

export function ImageUploader({
  onImagesUpload,
  isProcessing,
}: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        onImagesUpload(Array.from(e.dataTransfer.files));
        e.dataTransfer.clearData();
      }
    },
    [onImagesUpload]
  );

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        onImagesUpload(Array.from(e.target.files));
        e.target.value = ''; // Reset for re-uploading the same file
      }
    },
    [onImagesUpload]
  );

  const onButtonClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div
      className={cn(
        'relative flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 text-center transition-colors duration-200',
        isDragging ? 'border-primary bg-primary/10' : 'border-border bg-card'
      )}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={handleChange}
        disabled={isProcessing}
      />
      <UploadCloud className="mb-4 h-12 w-12 text-muted-foreground" />
      <p className="mb-2 text-lg font-semibold text-foreground">
        Drag & drop your images here
      </p>
      <p className="mb-4 text-sm text-muted-foreground">
        or click to browse (up to 20 images)
      </p>
      <Button onClick={onButtonClick} disabled={isProcessing}>
        Browse Files
      </Button>
    </div>
  );
}
