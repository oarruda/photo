'use client';

import React, { useState, useMemo, useCallback } from 'react';
import JSZip from 'jszip';
import { autoDetectAndRemoveWatermarks } from '@/ai/flows/auto-detect-remove-watermarks';
import { enhanceResolutionForWatermarkRemoval } from '@/ai/flows/enhance-resolution-watermark-removal';
import type { ImageState } from '@/lib/types';
import { fileToDataUrl } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

import { Header } from './header';
import { ImageUploader } from './image-uploader';
import { ImageGrid } from './image-grid';
import { Controls } from './controls';

const MAX_IMAGES = 20;

export function DewatermarkClient() {
  const { toast } = useToast();
  const [images, setImages] = useState<ImageState[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleImagesUpload = useCallback((files: File[]) => {
      const remainingSlots = MAX_IMAGES - images.length;
      if (remainingSlots <= 0) {
        toast({
          title: 'Upload Limit Reached',
          description: `You have already uploaded the maximum of ${MAX_IMAGES} images.`,
          variant: 'destructive',
        });
        return;
      }

      const acceptedFiles = files.slice(0, remainingSlots);

      if (files.length > acceptedFiles.length) {
        toast({
          title: 'Limit Exceeded',
          description: `You can only upload up to ${MAX_IMAGES} images. ${acceptedFiles.length} of ${files.length} images were added.`,
          variant: 'destructive',
        });
      }

      const newImages: ImageState[] = acceptedFiles
        .filter(file => {
          if (!file.type.startsWith('image/')) {
            toast({
              title: 'Invalid File Type',
              description: `${file.name} is not a valid image and was skipped.`,
              variant: 'destructive',
            });
            return false;
          }
          return true;
        })
        .map((file, index) => ({
          id: `${file.name}-${Date.now()}-${index}`,
          file,
          previewUrl: URL.createObjectURL(file),
          status: 'waiting',
          progress: 0,
          processedUrl: null,
        }));
      
      if (newImages.length > 0) {
        setImages(prev => [...prev, ...newImages]);
      }
    }, [images.length, toast]);

  const handleProcessImages = useCallback(async () => {
    setIsProcessing(true);
    let errorCount = 0;

    const imagesToProcess = images.filter(img => img.status === 'waiting');

    for (const image of imagesToProcess) {
      try {
        setImages(prev => prev.map(img => img.id === image.id ? { ...img, status: 'enhancing', progress: 20 } : img));
        const dataUrl = await fileToDataUrl(image.file);
        
        const enhanced = await enhanceResolutionForWatermarkRemoval({ imageUri: dataUrl });
        setImages(prev => prev.map(img => img.id === image.id ? { ...img, progress: 50, status: 'removing' } : img));
        
        const result = await autoDetectAndRemoveWatermarks({ photoDataUri: enhanced.enhancedImageUri });
        
        setImages(prev => prev.map(img => img.id === image.id ? { ...img, status: 'done', progress: 100, processedUrl: result.watermarkRemovedPhotoDataUri } : img));
      } catch (error) {
        errorCount++;
        console.error('Error processing image:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown AI error occurred.';
        setImages(prev => prev.map(img => img.id === image.id ? { ...img, status: 'error', progress: 0, error: errorMessage } : img));
      }
    }

    setIsProcessing(false);
    toast({
      title: 'Processing Complete',
      description: `${imagesToProcess.length - errorCount} images processed successfully. ${errorCount > 0 ? `${errorCount} failed.` : ''}`,
      variant: errorCount > 0 ? 'destructive' : 'default',
    });
  }, [images, toast]);

  const handleDownloadZip = useCallback(async () => {
    setIsDownloading(true);
    const processedImages = images.filter(img => img.status === 'done' && img.processedUrl);

    if (processedImages.length === 0) {
      toast({ title: 'No Images to Download', description: 'There are no successfully processed images.', variant: 'destructive'});
      setIsDownloading(false);
      return;
    }

    try {
      const zip = new JSZip();
      
      for (const image of processedImages) {
        if (image.processedUrl) {
          const response = await fetch(image.processedUrl);
          const blob = await response.blob();
          zip.file(image.file.name, blob);
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(zipBlob);
      link.download = 'DeWatermark_Pack.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);

    } catch (error) {
        console.error('Error creating ZIP file:', error);
        toast({ title: 'Download Failed', description: 'Could not create the ZIP file.', variant: 'destructive'});
    } finally {
        setIsDownloading(false);
    }
  }, [images, toast]);

  const imagesToProcess = useMemo(() => images.filter(img => img.status === 'waiting'), [images]);
  const processedImages = useMemo(() => images.filter(img => img.status === 'done'), [images]);

  return (
    <>
      <Header />
      <div className="w-full max-w-5xl">
        <div className="flex flex-col items-center justify-center gap-8">
            {images.length < MAX_IMAGES && (
                <ImageUploader onImagesUpload={handleImagesUpload} isProcessing={isProcessing} />
            )}
            <ImageGrid images={images} />
            {images.length > 0 && (
                <Controls
                    onProcess={handleProcessImages}
                    onDownload={handleDownloadZip}
                    isProcessing={isProcessing}
                    isDownloading={isDownloading}
                    canProcess={imagesToProcess.length > 0}
                    canDownload={processedImages.length > 0}
                    imagesToProcessCount={imagesToProcess.length}
                />
            )}
        </div>
      </div>
    </>
  );
}
