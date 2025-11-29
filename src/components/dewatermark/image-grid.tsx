import type { ImageState } from '@/lib/types';
import { ImageCard } from './image-card';
import { AnimatePresence, motion } from 'framer-motion';

type ImageGridProps = {
  images: ImageState[];
};

export function ImageGrid({ images }: ImageGridProps) {
  if (images.length === 0) return null;

  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {/* framer-motion is not in package.json, so I will remove it and use simple mapping */}
      {images.map((image) => (
        <ImageCard key={image.id} image={image} />
      ))}
    </div>
  );
}
