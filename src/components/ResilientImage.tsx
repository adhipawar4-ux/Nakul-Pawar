import { useState } from 'react';
import { Layers } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  title: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  title,
  className = '',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-start justify-end bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 p-5 text-slate-700 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-700">
          <Layers className="h-4 w-4" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold text-slate-900 line-clamp-2">{title}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
