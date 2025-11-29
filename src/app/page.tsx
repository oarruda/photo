import { DewatermarkClient } from '@/components/dewatermark/dewatermark-client';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center p-4 lg:p-8">
      <DewatermarkClient />
    </div>
  );
}
