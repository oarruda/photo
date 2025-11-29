import { Button } from '@/components/ui/button';
import { Download, Play, Loader2 } from 'lucide-react';

type ControlsProps = {
  onProcess: () => void;
  onDownload: () => void;
  isProcessing: boolean;
  isDownloading: boolean;
  canProcess: boolean;
  canDownload: boolean;
  imagesToProcessCount: number;
};

export function Controls({
  onProcess,
  onDownload,
  isProcessing,
  isDownloading,
  canProcess,
  canDownload,
  imagesToProcessCount,
}: ControlsProps) {
  return (
    <div className="my-8 flex w-full max-w-4xl flex-col items-center justify-center gap-4 rounded-lg border bg-card p-6 shadow-sm sm:flex-row">
      <Button
        size="lg"
        onClick={onProcess}
        disabled={isProcessing || !canProcess}
        className="w-full sm:w-auto"
      >
        {isProcessing ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <Play className="mr-2 h-5 w-5" />
        )}
        {isProcessing
          ? 'Processing...'
          : `Process ${imagesToProcessCount} Image${imagesToProcessCount !== 1 ? 's' : ''}`}
      </Button>
      <Button
        size="lg"
        variant="outline"
        onClick={onDownload}
        disabled={isProcessing || isDownloading || !canDownload}
        className="w-full sm:w-auto"
      >
        {isDownloading ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <Download className="mr-2 h-5 w-5" />
        )}
        Download Pack
      </Button>
    </div>
  );
}
