import { ImageMinus } from 'lucide-react';

export function Header() {
  return (
    <header className="flex w-full flex-col items-center justify-center space-y-4 py-8 text-center">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-primary p-2 text-primary-foreground">
          <ImageMinus className="h-8 w-8" />
        </div>
        <h1 className="font-headline text-4xl font-bold tracking-tight lg:text-5xl">
          DeWatermark
        </h1>
      </div>
      <p className="max-w-2xl text-lg text-muted-foreground">
        Upload up to 20 images to automatically remove watermarks. Download your
        clean, high-resolution images in a single ZIP file.
      </p>
    </header>
  );
}
