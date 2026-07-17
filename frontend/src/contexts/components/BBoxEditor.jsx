import React, { useEffect, useMemo, useRef, useState } from "react";

function clamp01(v) {
  if (Number.isNaN(v)) return 0;
  return Math.min(1, Math.max(0, v));
}

function normalizeBox(box) {
  const [x1, y1, x2, y2] = box.map(clamp01);
  return [
    Math.min(x1, x2),
    Math.min(y1, y2),
    Math.max(x1, x2),
    Math.max(y1, y2),
  ];
}

function normalizeAngleDeg(angle) {
  const a = Number(angle);
  if (Number.isNaN(a)) return 0;
  return ((a % 360) + 360) % 360;
}

export default function BBoxEditor({
  src,
  alt,
  damages,
  hoveredDamageId,
  selectedDamageId,
  onHoverDamageIdChange,
  onSelectedDamageIdChange,
  isEditing,
  isDrawing,
  onDrawingChange,
  onAddBox,
  onUpdateBox,
  onUpdateDamage,
}) {
  const safeDamages = useMemo(
    () => (Array.isArray(damages) ? damages : []),
    [damages]
  );

  const containerRef = useRef(null);
  const imgRef = useRef(null);
  const [imageRect, setImageRect] = useState(null); // {left, top, width, height} relative to container
  const [draft, setDraft] = useState(null); // {x1,y1,x2,y2} normalized
  const [drag, setDrag] = useState(null); // {id, startPt:{x,y}, startBox:[x1,y1,x2,y2]}
  const [rotateDrag, setRotateDrag] = useState(null); // {id, cx, cy, startPointerAngleDeg, startAngleDeg}

  const overlayStyle = useMemo(() => {
    if (!imageRect) return { display: "none" };
    return {
      left: `${imageRect.left}px`,
      top: `${imageRect.top}px`,
      width: `${imageRect.width}px`,
      height: `${imageRect.height}px`,
    };
  }, [imageRect]);

  const updateRects = () => {
    const containerEl = containerRef.current;
    const imgEl = imgRef.current;
    if (!containerEl || !imgEl) return;
    const container = containerEl.getBoundingClientRect();
    const img = imgEl.getBoundingClientRect();

    const naturalW = imgEl.naturalWidth || 0;
    const naturalH = imgEl.naturalHeight || 0;

    // `object-contain` letterboxes inside the <img> element; compute the
    // actual rendered content rect so normalized box coords map to pixels.
    if (naturalW > 0 && naturalH > 0 && img.width > 0 && img.height > 0) {
      const scale = Math.min(img.width / naturalW, img.height / naturalH);
      const contentW = naturalW * scale;
      const contentH = naturalH * scale;
      const contentLeft = img.left - container.left + (img.width - contentW) / 2;
      const contentTop = img.top - container.top + (img.height - contentH) / 2;

      setImageRect({
        left: contentLeft,
        top: contentTop,
        width: contentW,
        height: contentH,
      });
      return;
    }

    // Fallback (before natural size is known)
    setImageRect({
      left: img.left - container.left,
      top: img.top - container.top,
      width: img.width,
      height: img.height,
    });
  };

  useEffect(() => {
    updateRects();
    const handleResize = () => updateRects();
    window.addEventListener("resize", handleResize);

    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => updateRects());
      if (containerRef.current) ro.observe(containerRef.current);
      if (imgRef.current) ro.observe(imgRef.current);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      if (ro) ro.disconnect();
    };
  }, [src]);

  const getNormalizedPoint = (evt) => {
    const containerEl = containerRef.current;
    if (!containerEl || !imageRect) return null;
    const container = containerEl.getBoundingClientRect();
    const x = evt.clientX - (container.left + imageRect.left);
    const y = evt.clientY - (container.top + imageRect.top);
    if (imageRect.width <= 0 || imageRect.height <= 0) return null;
    return {
      x: clamp01(x / imageRect.width),
      y: clamp01(y / imageRect.height),
    };
  };

  const finalizeDraft = (box) => {
    const [x1, y1, x2, y2] = normalizeBox(box);
    const minSize = 0.01; // ~1% of image
    if (x2 - x1 < minSize || y2 - y1 < minSize) return;
    onAddBox([x1, y1, x2, y2]);
  };

  const damageIndexById = useMemo(() => {
    const map = new Map();
    safeDamages.forEach((d, idx) => {
      if (d?.id != null) map.set(d.id, idx);
    });
    return map;
  }, [safeDamages]);

  const orderedForOverlay = useMemo(() => {
    const predicted = [];
    const manual = [];
    for (const d of safeDamages) {
      if (d?.source === "manual") manual.push(d);
      else predicted.push(d);
    }
    return { predicted, manual };
  }, [safeDamages]);

  const getDisplayIndex = (d, fallbackIdx) => {
    if (d?.id != null && damageIndexById.has(d.id)) {
      return damageIndexById.get(d.id);
    }
    return fallbackIdx;
  };

  const selectedDamage = useMemo(() => {
    if (!selectedDamageId) return null;
    return safeDamages.find((d) => d?.id === selectedDamageId) || null;
  }, [safeDamages, selectedDamageId]);

  const selectedManualRotation = useMemo(() => {
    if (!selectedDamage || selectedDamage.source !== "manual") return null;
    if (!selectedDamage.box) return null;
    const [x1, y1, x2, y2] = normalizeBox(selectedDamage.box);
    const cx = x1 + (x2 - x1) / 2;
    const cy = y1 + (y2 - y1) / 2;
    const angle = normalizeAngleDeg(selectedDamage.angle ?? 0);
    return { cx, cy, angle, box: [x1, y1, x2, y2] };
  }, [selectedDamage]);

  const setDamagePatch = (damageId, patch) => {
    if (onUpdateDamage) onUpdateDamage(damageId, patch);
    else if (patch?.box && onUpdateBox) onUpdateBox(damageId, patch.box);
  };

  const onPointerDown = (evt) => {
    if (!isEditing || !isDrawing) return;
    const pt = getNormalizedPoint(evt);
    if (!pt) return;
    evt.preventDefault();
    evt.stopPropagation();
    onSelectedDamageIdChange(null);
    setDraft({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
    evt.currentTarget.setPointerCapture?.(evt.pointerId);
  };

  const onPointerMove = (evt) => {
    if (rotateDrag) {
      const pt = getNormalizedPoint(evt);
      if (!pt) return;
      const pointerAngle =
        (Math.atan2(pt.y - rotateDrag.cy, pt.x - rotateDrag.cx) * 180) /
        Math.PI;
      const delta = pointerAngle - rotateDrag.startPointerAngleDeg;
      const next = normalizeAngleDeg(rotateDrag.startAngleDeg + delta);
      setDamagePatch(rotateDrag.id, { angle: next });
      return;
    }

    if (drag) {
      const pt = getNormalizedPoint(evt);
      if (!pt) return;

      const [sx1, sy1, sx2, sy2] = drag.startBox;
      const dx = pt.x - drag.startPt.x;
      const dy = pt.y - drag.startPt.y;

      let nx1 = sx1 + dx;
      let nx2 = sx2 + dx;
      let ny1 = sy1 + dy;
      let ny2 = sy2 + dy;

      if (nx1 < 0) {
        nx2 -= nx1;
        nx1 = 0;
      }
      if (nx2 > 1) {
        const over = nx2 - 1;
        nx1 -= over;
        nx2 = 1;
      }
      if (ny1 < 0) {
        ny2 -= ny1;
        ny1 = 0;
      }
      if (ny2 > 1) {
        const over = ny2 - 1;
        ny1 -= over;
        ny2 = 1;
      }

      nx1 = clamp01(nx1);
      nx2 = clamp01(nx2);
      ny1 = clamp01(ny1);
      ny2 = clamp01(ny2);

      setDamagePatch(drag.id, { box: [nx1, ny1, nx2, ny2] });
      return;
    }

    if (!draft) return;
    const pt = getNormalizedPoint(evt);
    if (!pt) return;
    setDraft((d) => (d ? { ...d, x2: pt.x, y2: pt.y } : d));
  };

  const onPointerUp = (evt) => {
    if (rotateDrag) {
      evt.preventDefault();
      evt.stopPropagation();
      setRotateDrag(null);
      return;
    }
    if (drag) {
      evt.preventDefault();
      evt.stopPropagation();
      setDrag(null);
      return;
    }
    if (!draft) return;
    evt.preventDefault();
    evt.stopPropagation();
    finalizeDraft([draft.x1, draft.y1, draft.x2, draft.y2]);
    setDraft(null);
    onDrawingChange(false);
  };

  return (
    <div
      ref={containerRef}
      className="relative h-64 rounded-md border bg-slate-50 dark:border-slpa-border/20 dark:bg-slate-900 md:h-[500px]"
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className="h-full w-full object-contain"
        onLoad={updateRects}
      />

      <div
        className={`absolute ${isEditing && isDrawing ? "cursor-crosshair" : ""}`}
        style={overlayStyle}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onClick={() => {
          if (drag || draft || rotateDrag) return;
          onSelectedDamageIdChange(null);
        }}
      >
        {/* SVG overlay in normalized coords */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
        >
          {[...orderedForOverlay.predicted, ...orderedForOverlay.manual].map(
            (d, overlayIdx) => {
              if (!d?.box) return null;
              const [x1, y1, x2, y2] = normalizeBox(d.box);
              const isHovered = hoveredDamageId === d.id;
              const isSelected = selectedDamageId === d.id;
              const isManual = d.source === "manual";
              const angleDeg = normalizeAngleDeg(d.angle ?? 0);
              const cx = x1 + (x2 - x1) / 2;
              const cy = y1 + (y2 - y1) / 2;

              const baseStroke = isManual ? "#22c55e" : "#ef4444";
              const baseFill = isManual
                ? "rgba(34,197,94,0.10)"
                : "rgba(239,68,68,0.10)";

              const stroke = isSelected
                ? "#60a5fa"
                : isHovered
                ? "#facc15"
                : baseStroke;
              const fill = isSelected
                ? "rgba(96,165,250,0.08)"
                : isHovered
                ? "rgba(250,204,21,0.05)"
                : baseFill;

              return (
                <rect
                  key={d.id || overlayIdx}
                  x={x1}
                  y={y1}
                  width={x2 - x1}
                  height={y2 - y1}
                  transform={
                    angleDeg
                      ? `rotate(${angleDeg} ${cx} ${cy})`
                      : undefined
                  }
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={0.5}
                  vectorEffect="non-scaling-stroke"
                  onPointerEnter={() => onHoverDamageIdChange(d.id)}
                  onPointerLeave={() => onHoverDamageIdChange(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isEditing || isDrawing) return;
                    onSelectedDamageIdChange(d.id);
                  }}
                  onPointerDown={(e) => {
                    if (!isEditing || isDrawing) return;
                    if (d?.source !== "manual") return;
                    const pt = getNormalizedPoint(e);
                    if (!pt) return;
                    e.preventDefault();
                    e.stopPropagation();
                    onSelectedDamageIdChange(d.id);
                    setDraft(null);
                    onDrawingChange(false);
                    setRotateDrag(null);
                    setDrag({
                      id: d.id,
                      startPt: pt,
                      startBox: normalizeBox(d.box),
                    });
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                  }}
                />
              );
            }
          )}

          {isEditing &&
            !isDrawing &&
            selectedManualRotation &&
            selectedDamageId &&
            !drag &&
            !draft && (
              <>
                {/* Rotation handle for selected manual box */}
                <line
                  x1={selectedManualRotation.cx}
                  y1={selectedManualRotation.cy}
                  x2={selectedManualRotation.cx}
                  y2={Math.max(0, selectedManualRotation.box[1] - 0.04)}
                  stroke="#1d4ed8"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
                <circle
                  cx={selectedManualRotation.cx}
                  cy={Math.max(0, selectedManualRotation.box[1] - 0.04)}
                  r={0.012}
                  fill="#1d4ed8"
                  stroke="#ffffff"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                  onPointerDown={(e) => {
                    if (!selectedDamageId) return;
                    const pt = getNormalizedPoint(e);
                    if (!pt) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const startPointerAngleDeg =
                      (Math.atan2(
                        pt.y - selectedManualRotation.cy,
                        pt.x - selectedManualRotation.cx
                      ) *
                        180) /
                      Math.PI;
                    setDrag(null);
                    setDraft(null);
                    onDrawingChange(false);
                    setRotateDrag({
                      id: selectedDamageId,
                      cx: selectedManualRotation.cx,
                      cy: selectedManualRotation.cy,
                      startPointerAngleDeg,
                      startAngleDeg: selectedManualRotation.angle,
                    });
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                  }}
                />
              </>
            )}

          {draft && (
            <rect
              x={Math.min(draft.x1, draft.x2)}
              y={Math.min(draft.y1, draft.y2)}
              width={Math.abs(draft.x2 - draft.x1)}
              height={Math.abs(draft.y2 - draft.y1)}
              fill="rgba(37,99,235,0.18)"
              stroke="#1d4ed8"
              strokeWidth={1.5}
              strokeDasharray="6 4"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>

        {/* Labels (HTML for crisp text) */}
        {safeDamages.map((d, idx) => {
          if (!d.box) return null;
          const [x1, y1] = normalizeBox(d.box);
          const isHovered = hoveredDamageId === d.id;
          const isSelected = selectedDamageId === d.id;
          const isNearTop = y1 < 0.05;
          const isManual = d.source === "manual";
          const bg = isSelected
            ? "bg-blue-500"
            : isHovered
            ? "bg-yellow-500"
            : isManual
            ? "bg-green-500"
            : "bg-red-500";
          const displayIndex = getDisplayIndex(d, idx);
	          return (
	            <div
	              key={`${d.id || idx}-label`}
	              className={`pointer-events-none absolute left-0 whitespace-nowrap px-1.5 py-0.5 text-[10px] font-bold text-white ${
	                isNearTop ? "rounded-b-sm" : "rounded-t-sm"
	              } ${bg}`}
	              style={{
	                left: `${x1 * 100}%`,
	                top: `${y1 * 100}%`,
	                transform: isNearTop ? "translateY(0)" : "translateY(-110%)",
	              }}
	            >
	              {displayIndex + 1} | {d.label}
	              {!isManual && (
	                <> ({Math.round((d.confidence ?? 1) * 100)}%)</>
	              )}
	            </div>
	          );
	        })}
      </div>
    </div>
  );
}
