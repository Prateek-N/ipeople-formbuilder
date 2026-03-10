import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  label: string;
  width?: number;
  height?: number;
  value?: string | null; // PNG dataURL
  required?: boolean;
  showError?: boolean; // NEW: parent can trigger error display (on submit)
  errorText?: string;
  onChange: (dataUrl: string | null) => void;
};

export default function SignatureField({
  label,
  width = 520,
  height = 220,
  value = null,
  required = false,
  showError = false,
  errorText = "Signature is required.",
  onChange,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [hasInk, setHasInk] = useState<boolean>(!!value);
  const [localShowError, setLocalShowError] = useState<boolean>(false);

  const ratio = useMemo(() => window.devicePixelRatio || 1, []);

  function getCtx() {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext("2d");
  }

  function setCanvasSize() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);

    const ctx = getCtx();
    if (!ctx) return;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }

  function clear() {
    const ctx = getCtx();
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    setHasInk(false);
    onChange(null);

    if (required) setLocalShowError(true);
  }

  function loadFromValue(dataUrl: string) {
    const img = new Image();
    img.onload = () => {
      const ctx = getCtx();
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      setHasInk(true);
      setLocalShowError(false);
    };
    img.src = dataUrl;
  }

  function save() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = width;
    exportCanvas.height = height;

    const exportCtx = exportCanvas.getContext("2d");
    if (!exportCtx) return;

    exportCtx.drawImage(canvas, 0, 0, width, height);

    const dataUrl = exportCanvas.toDataURL("image/png");
    onChange(dataUrl);

    setHasInk(true);
    setLocalShowError(false);
  }

  function getPointFromEvent(e: PointerEvent) {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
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

    ctx.lineTo(p.x, p.y);
    ctx.stroke();

    lastPointRef.current = p;
    setHasInk(true);
  }

  function endDraw() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;

    save();
  }

  useEffect(() => {
    setCanvasSize();

    const canvas = canvasRef.current;
    if (!canvas) return;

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

  useEffect(() => {
    if (!value) return;
    setCanvasSize();
    loadFromValue(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // NEW: when parent triggers submit validation
  useEffect(() => {
    if (required && showError && !hasInk) {
      setLocalShowError(true);
    }
  }, [required, showError, hasInk]);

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

  const shouldShowError = required && (localShowError || (showError && !hasInk));

  return (
    <div style={{ maxWidth: width }}>
      <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>
        {label} {required ? <span style={{ color: "crimson" }}>*</span> : null}
      </label>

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

        {shouldShowError && <div style={{ color: "crimson", marginTop: 8 }}>{errorText}</div>}
      </div>
    </div>
  );
}