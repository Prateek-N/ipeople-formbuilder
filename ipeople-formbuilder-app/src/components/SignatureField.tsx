import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  label: string;
  width?: number;
  height?: number;
  value?: string | null; // PNG dataURL
  onChange: (dataUrl: string | null) => void;
};

export default function SignatureField({
  label,
  width = 520,
  height = 220,
  value = null,
  onChange,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [hasInk, setHasInk] = useState<boolean>(!!value);

  const ratio = useMemo(() => window.devicePixelRatio || 1, []);

  function getCtx() {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext("2d");
  }

  function setCanvasSize() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // CSS size
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    // actual pixel buffer (for crisp drawing on high DPI screens)
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);

    const ctx = getCtx();
    if (!ctx) return;

    // scale all drawing operations
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    // default pen style
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, width, height);
    setHasInk(false);
    onChange(null);
  }

  function loadFromValue(dataUrl: string) {
    const img = new Image();
    img.onload = () => {
      const ctx = getCtx();
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      setHasInk(true);
    };
    img.src = dataUrl;
  }

  function save() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // We want the CSS-size image (not scaled buffer), so create an export canvas
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = width;
    exportCanvas.height = height;

    const exportCtx = exportCanvas.getContext("2d");
    if (!exportCtx) return;

    exportCtx.drawImage(canvas, 0, 0, width, height);

    const dataUrl = exportCanvas.toDataURL("image/png");
    onChange(dataUrl);
  }

  function getPointFromEvent(e: PointerEvent) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function startDraw(e: PointerEvent) {
    const ctx = getCtx();
    if (!ctx) return;

    drawingRef.current = true;
    const p = getPointFromEvent(e);
    if (!p) return;
    lastPointRef.current = p;

    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }

  function draw(e: PointerEvent) {
    if (!drawingRef.current) return;
    const ctx = getCtx();
    if (!ctx) return;

    const p = getPointFromEvent(e);
    if (!p) return;

    const last = lastPointRef.current;
    if (!last) {
      lastPointRef.current = p;
      return;
    }

    // draw line segment
    ctx.lineTo(p.x, p.y);
    ctx.stroke();

    lastPointRef.current = p;
    setHasInk(true);
  }

  function endDraw() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;

    // Save after user finishes a stroke
    save();
  }

  useEffect(() => {
    setCanvasSize();

    const canvas = canvasRef.current;
    if (!canvas) return;

    // Important for touch: avoid scrolling while drawing
    canvas.style.touchAction = "none";

    const onPointerDown = (e: PointerEvent) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      startDraw(e);
    };

    const onPointerMove = (e: PointerEvent) => {
      e.preventDefault();
      draw(e);
    };

    const onPointerUp = (e: PointerEvent) => {
      e.preventDefault();
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {}
      endDraw();
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, ratio]);

  // If parent passes a saved signature, load it
  useEffect(() => {
    if (!value) return;
    setCanvasSize();
    loadFromValue(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function downloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = width;
    exportCanvas.height = height;

    const exportCtx = exportCanvas.getContext("2d");
    if (!exportCtx) return;

    exportCtx.drawImage(canvas, 0, 0, width, height);

    const dataUrl = exportCanvas.toDataURL("image/png");

    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "signature.png";
    a.click();
  }

  return (
    <div style={{ maxWidth: width }}>
      <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>{label}</label>

      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: 10,
          padding: 10,
          background: "#fff",
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            display: "block",
            border: "1px solid #eee",
            borderRadius: 8,
            background: "#fafafa",
          }}
        />

        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <button type="button" onClick={clear}>
            Clear
          </button>

          <button type="button" onClick={downloadPng} disabled={!hasInk}>
            Download PNG
          </button>

          <div style={{ fontSize: 12, opacity: 0.8, alignSelf: "center" }}>
            Draw with mouse or touch.
          </div>
        </div>
      </div>
    </div>
  );
}