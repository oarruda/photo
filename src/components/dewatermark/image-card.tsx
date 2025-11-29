import type { ImageState } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Hourglass,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

export function ImageCard({ image }: { image: ImageState }) {
  const getStatusIndicator = () => {
    switch (image.status) {
      case 'enhancing':
      case 'removing':
        return (
          <Badge variant="secondary" className="gap-1.5 border-none">
            <Loader2 className="h-3 w-3 animate-spin" />
            {image.status === 'enhancing' ? 'Enhancing' : 'Removing'}
          </Badge>
        );
      case 'done':
        return (
          <Badge className="gap-1.5 border-transparent bg-accent text-accent-foreground hover:bg-accent/80">
            <CheckCircle2 className="h-3 w-3" />
            Done
          </Badge>
        );
      case 'error':
        return (
          <Badge variant="destructive" className="gap-1.5">
            <AlertCircle className="h-3 w-3" />
            Error
          </Badge>
        );
      case 'waiting':
      default:
        return (
          <Badge variant="outline" className="gap-1.5">
            <Hourglass className="h-3 w-3" />
            Waiting
          </Badge>
        );
    }
  };

  const getAccentColor = () => {
    switch (image.status) {
      case 'done':
        return 'border-accent';
      case 'error':
        return 'border-destructive';
      case 'enhancing':
      case 'removing':
        return 'border-primary';
      default:
        return 'border-border';
    }
  };

  const imageSrc = image.processedUrl || image.previewUrl;

  return (
    <Card
      className={`overflow-hidden shadow-md transition-all duration-300 hover:shadow-xl ${getAccentColor()} border-2`}
    >
      <CardContent className="p-0">
        <div className="relative aspect-square w-full bg-muted">
          <Image
            src={imageSrc}
            alt={image.file.name}
            fill
            className="object-cover transition-opacity duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
          />
          {(image.status === 'enhancing' || image.status === 'removing') && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <Loader2 className="h-8 w-8 animate-spin text-white" />
            </div>
          )}
        </div>
        <div className="space-y-2 p-3">
          <div className="flex items-center justify-between gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <p className="truncate text-xs font-medium text-muted-foreground">
                    {image.file.name}
                  </p>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{image.file.name}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            {getStatusIndicator()}
          </div>
          <Progress
            value={image.progress}
            className="h-2 [&>div]:bg-primary"
          />
          {image.error && (
            <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="truncate text-xs text-destructive">
                  {image.error}
                </p>
              </TooltipTrigger>
              <TooltipContent>
                <p>{image.error}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
