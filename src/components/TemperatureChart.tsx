import React, { useEffect, useRef } from 'react';

export function TemperatureChart({ values }: { values: number[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx || values.length < 2) {
      return;
    }

    const { width, height } = canvas;
    const padding = 12;
    const min = Math.min(...values) - 0.25;
    const max = Math.max(...values) + 0.25;

    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = '#5794f2';
    ctx.lineWidth = 3;
    ctx.beginPath();

    values.forEach((value, index) => {
      const x = padding + (index / (values.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((value - min) / (max - min)) * (height - 2 * padding);

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();
  }, [values]);

  if (values.length < 2) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={140}
      style={{ width: '100%', maxWidth: 600, height: 'auto' }}
      role="img"
      aria-label="Temperature readings in measurement order"
    />
  );
}