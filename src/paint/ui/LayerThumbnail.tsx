import { memo, useLayoutEffect, useRef } from 'react';

export const LayerThumbnail = memo(function LayerThumbnail({
  source,
  version,
}: {
  source: HTMLCanvasElement;
  version: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !source.width || !source.height) return;
    const scale = Math.min(36 / source.width, 30 / source.height);
    const w = source.width * scale;
    const h = source.height * scale;
    ctx.clearRect(0, 0, 36, 30);
    ctx.drawImage(source, (36 - w) / 2, (30 - h) / 2, w, h);
  }, [source, version]);
  return <canvas ref={ref} width={36} height={30} className="layer-thumb" aria-hidden="true" />;
});
