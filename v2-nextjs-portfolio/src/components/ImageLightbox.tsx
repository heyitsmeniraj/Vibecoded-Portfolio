"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { isVideoSrc } from '@/lib/media';

interface ImageLightboxProps {
  images: string[];
  initialIndex: number;
  title: string;
  onClose: () => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;

function clamp(val: number, min: number, max: number) {
  return Math.min(Math.max(val, min), max);
}

export default function ImageLightbox({
  images,
  initialIndex,
  title,
  onClose,
}: ImageLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isGesturing, setIsGesturing] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const scaleRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });

  const gestureRef = useRef<{
    mode: 'none' | 'pan' | 'swipe' | 'pinch' | 'mouse-pan';
    startX: number;
    startY: number;
    startOffset: { x: number; y: number };
    startScale: number;
    startDist: number;
    startMid: { x: number; y: number };
    startTime: number;
    moved: boolean;
    swipeDx: number;
  }>({
    mode: 'none',
    startX: 0,
    startY: 0,
    startOffset: { x: 0, y: 0 },
    startScale: 1,
    startDist: 0,
    startMid: { x: 0, y: 0 },
    startTime: 0,
    moved: false,
    swipeDx: 0,
  });

  const lastTapRef = useRef<{ time: number; x: number; y: number }>({
    time: 0,
    x: 0,
    y: 0,
  });

  const clampOffset = useCallback((x: number, y: number, s: number) => {
    if (s <= 1) return { x: 0, y: 0 };
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img) return { x, y };

    const maxX = Math.max(0, (img.offsetWidth * s - stage.clientWidth) / 2);
    const maxY = Math.max(0, (img.offsetHeight * s - stage.clientHeight) / 2);
    return {
      x: clamp(x, -maxX, maxX),
      y: clamp(y, -maxY, maxY),
    };
  }, []);

  const applyTransform = useCallback(
    (nextScale: number, nextOffset: { x: number; y: number }) => {
      const clampedScale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
      const clampedOffset = clampOffset(nextOffset.x, nextOffset.y, clampedScale);
      scaleRef.current = clampedScale;
      offsetRef.current = clampedOffset;
      setScale(clampedScale);
      setOffset(clampedOffset);
    },
    [clampOffset]
  );

  const resetZoom = useCallback(() => {
    applyTransform(1, { x: 0, y: 0 });
  }, [applyTransform]);

  const goToIndex = useCallback(
    (index: number) => {
      if (images.length === 0) return;
      const wrapped = (index + images.length) % images.length;
      setCurrentIndex(wrapped);
      resetZoom();
    },
    [images.length, resetZoom]
  );

  // Lock body scroll & handle keyboard controls
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        goToIndex(currentIndex - 1);
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        goToIndex(currentIndex + 1);
      } else if (e.key === '+' || e.key === '=') {
        applyTransform(scaleRef.current + 0.5, offsetRef.current);
      } else if (e.key === '-') {
        applyTransform(scaleRef.current - 0.5, offsetRef.current);
      } else if (e.key === '0') {
        resetZoom();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentIndex, images.length, onClose, goToIndex, applyTransform, resetZoom]);

  // Desktop mouse wheel zoom (non-passive so scrolling doesn't leak)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const handleWheel = (e: WheelEvent) => {
      if (isVideoSrc(images[currentIndex] || images[0] || '')) return;
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      const pointX = e.clientX - (rect.left + rect.width / 2);
      const pointY = e.clientY - (rect.top + rect.height / 2);

      const zoomFactor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      const prevScale = scaleRef.current;
      const nextScale = clamp(prevScale * zoomFactor, MIN_SCALE, MAX_SCALE);
      if (nextScale === prevScale) return;

      const ratio = nextScale / prevScale;
      const nextOffset = {
        x: pointX - (pointX - offsetRef.current.x) * ratio,
        y: pointY - (pointY - offsetRef.current.y) * ratio,
      };
      applyTransform(nextScale, nextOffset);
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  }, [applyTransform, currentIndex, images]);

  if (images.length === 0) return null;

  const getTouchDistance = (t1: React.Touch, t2: React.Touch) => {
    const dx = t2.clientX - t1.clientX;
    const dy = t2.clientY - t1.clientY;
    return Math.hypot(dx, dy);
  };

  const getTouchMidpointRelative = (t1: React.Touch, t2: React.Touch) => {
    const stage = stageRef.current;
    const midClientX = (t1.clientX + t2.clientX) / 2;
    const midClientY = (t1.clientY + t2.clientY) / 2;
    if (!stage) return { x: 0, y: 0 };
    const rect = stage.getBoundingClientRect();
    return {
      x: midClientX - (rect.left + rect.width / 2),
      y: midClientY - (rect.top + rect.height / 2),
    };
  };

  const toggleZoomAtPoint = (clientX: number, clientY: number) => {
    if (scaleRef.current > 1.05) {
      resetZoom();
      return;
    }
    const stage = stageRef.current;
    if (!stage) {
      applyTransform(2.5, { x: 0, y: 0 });
      return;
    }
    const rect = stage.getBoundingClientRect();
    const pointX = clientX - (rect.left + rect.width / 2);
    const pointY = clientY - (rect.top + rect.height / 2);
    const targetScale = 2.5;
    applyTransform(targetScale, {
      x: -pointX * (targetScale - 1),
      y: -pointY * (targetScale - 1),
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsGesturing(true);

    if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      gestureRef.current = {
        mode: 'pinch',
        startX: 0,
        startY: 0,
        startOffset: { ...offsetRef.current },
        startScale: scaleRef.current,
        startDist: getTouchDistance(t1, t2),
        startMid: getTouchMidpointRelative(t1, t2),
        startTime: Date.now(),
        moved: true,
        swipeDx: 0,
      };
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      gestureRef.current = {
        mode: scaleRef.current > 1.01 ? 'pan' : 'swipe',
        startX: t.clientX,
        startY: t.clientY,
        startOffset: { ...offsetRef.current },
        startScale: scaleRef.current,
        startDist: 0,
        startMid: { x: 0, y: 0 },
        startTime: Date.now(),
        moved: false,
        swipeDx: 0,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const g = gestureRef.current;

    if (e.touches.length === 2 && g.mode === 'pinch') {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const currDist = getTouchDistance(t1, t2);
      const currMid = getTouchMidpointRelative(t1, t2);
      if (g.startDist <= 0) return;

      const nextScale = clamp(g.startScale * (currDist / g.startDist), MIN_SCALE, MAX_SCALE);
      const ratio = nextScale / g.startScale;
      const panDx = currMid.x - g.startMid.x;
      const panDy = currMid.y - g.startMid.y;

      const nextOffset = {
        x: g.startMid.x - (g.startMid.x - g.startOffset.x) * ratio + panDx,
        y: g.startMid.y - (g.startMid.y - g.startOffset.y) * ratio + panDy,
      };
      applyTransform(nextScale, nextOffset);
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      const dx = t.clientX - g.startX;
      const dy = t.clientY - g.startY;
      if (Math.hypot(dx, dy) > 8) {
        g.moved = true;
      }

      if (g.mode === 'pan') {
        applyTransform(scaleRef.current, {
          x: g.startOffset.x + dx,
          y: g.startOffset.y + dy,
        });
      } else if (g.mode === 'swipe' && images.length > 1) {
        g.swipeDx = dx;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const g = gestureRef.current;

    // One finger lifted during a pinch -> continue panning cleanly with remaining finger
    if (e.touches.length === 1 && g.mode === 'pinch') {
      const t = e.touches[0];
      gestureRef.current = {
        mode: scaleRef.current > 1.01 ? 'pan' : 'none',
        startX: t.clientX,
        startY: t.clientY,
        startOffset: { ...offsetRef.current },
        startScale: scaleRef.current,
        startDist: 0,
        startMid: { x: 0, y: 0 },
        startTime: Date.now(),
        moved: true,
        swipeDx: 0,
      };
      return;
    }

    if (e.touches.length === 0) {
      setIsGesturing(false);

      if (g.mode === 'swipe' && images.length > 1 && Math.abs(g.swipeDx) > 55) {
        if (g.swipeDx < 0) {
          goToIndex(currentIndex + 1);
        } else {
          goToIndex(currentIndex - 1);
        }
        g.mode = 'none';
        return;
      }

      // Double-tap zoom
      if (!g.moved && Date.now() - g.startTime < 300 && e.changedTouches.length === 1) {
        const touch = e.changedTouches[0];
        const now = Date.now();
        const prev = lastTapRef.current;
        if (now - prev.time < 300 && Math.hypot(touch.clientX - prev.x, touch.clientY - prev.y) < 35) {
          lastTapRef.current = { time: 0, x: 0, y: 0 };
          toggleZoomAtPoint(touch.clientX, touch.clientY);
        } else {
          lastTapRef.current = { time: now, x: touch.clientX, y: touch.clientY };
        }
      }

      g.mode = 'none';
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 || scaleRef.current <= 1.01) return;
    e.preventDefault();
    setIsGesturing(true);
    gestureRef.current = {
      ...gestureRef.current,
      mode: 'mouse-pan',
      startX: e.clientX,
      startY: e.clientY,
      startOffset: { ...offsetRef.current },
      moved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const g = gestureRef.current;
    if (g.mode !== 'mouse-pan') return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (Math.hypot(dx, dy) > 4) g.moved = true;
    applyTransform(scaleRef.current, {
      x: g.startOffset.x + dx,
      y: g.startOffset.y + dy,
    });
  };

  const handleMouseUp = () => {
    if (gestureRef.current.mode === 'mouse-pan') {
      gestureRef.current.mode = 'none';
      setIsGesturing(false);
    }
  };

  const activeSrc = images[currentIndex] || images[0];
  const isVideo = isVideoSrc(activeSrc);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} image viewer`}
    >
      {/* Top Toolbar */}
      <div className="relative z-20 flex items-center justify-between px-4 py-3 md:px-6 md:py-4 border-b border-white/10 bg-black/60">
        <div className="flex items-center gap-3 min-w-0">
          {images.length > 1 && (
            <span className="text-xs tracking-widest text-zinc-300 font-light shrink-0">
              {currentIndex + 1} / {images.length}
            </span>
          )}
          <span className="text-xs md:text-sm text-zinc-400 font-light truncate">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isVideo && (
            <>
              <button
                type="button"
                onClick={() => applyTransform(scaleRef.current - 0.5, offsetRef.current)}
                disabled={scale <= MIN_SCALE}
                aria-label="Zoom out"
                className="w-10 h-10 flex items-center justify-center border border-white/15 bg-zinc-900/80 text-white hover:bg-white hover:text-black disabled:opacity-35 disabled:hover:bg-zinc-900/80 disabled:hover:text-white transition text-base"
              >
                −
              </button>

              {scale > 1.05 ? (
                <button
                  type="button"
                  onClick={resetZoom}
                  aria-label="Reset zoom"
                  className="h-10 px-3 flex items-center justify-center border border-white/15 bg-zinc-900/80 text-xs tracking-wider text-zinc-200 hover:bg-white hover:text-black transition"
                >
                  {Math.round(scale * 100)}%
                </button>
              ) : (
                <span className="h-10 px-2.5 flex items-center justify-center text-xs tracking-wider text-zinc-500">
                  100%
                </span>
              )}

              <button
                type="button"
                onClick={() => applyTransform(scaleRef.current + 0.5, offsetRef.current)}
                disabled={scale >= MAX_SCALE}
                aria-label="Zoom in"
                className="w-10 h-10 flex items-center justify-center border border-white/15 bg-zinc-900/80 text-white hover:bg-white hover:text-black disabled:opacity-35 disabled:hover:bg-zinc-900/80 disabled:hover:text-white transition text-base"
              >
                +
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close viewer"
            className="ml-1 w-10 h-10 flex items-center justify-center border border-white/20 bg-zinc-900/80 text-white hover:bg-white hover:text-black transition text-lg"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Interactive Media Stage */}
      <div
        ref={stageRef}
        className="relative flex-1 overflow-hidden flex items-center justify-center touch-none"
        onTouchStart={(e) => {
          if (isVideo) return;
          handleTouchStart(e);
        }}
        onTouchMove={(e) => {
          if (isVideo) return;
          handleTouchMove(e);
        }}
        onTouchEnd={(e) => {
          if (isVideo) return;
          handleTouchEnd(e);
        }}
        onTouchCancel={(e) => {
          if (isVideo) return;
          handleTouchEnd(e);
        }}
        onMouseDown={(e) => {
          if (isVideo) return;
          handleMouseDown(e);
        }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={(e) => {
          if (isVideo) return;
          toggleZoomAtPoint(e.clientX, e.clientY);
        }}
        onClick={(e) => {
          // Tap outside the media when not zoomed closes the lightbox
          if (e.target === stageRef.current && scaleRef.current <= 1.01) {
            onClose();
          }
        }}
      >
        {isVideo ? (
          <video
            key={activeSrc}
            src={activeSrc}
            controls
            playsInline
            autoPlay
            className="max-w-full max-h-full w-auto h-auto object-contain"
          />
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            ref={imgRef}
            src={activeSrc}
            alt={images.length > 1 ? `${title} ${currentIndex + 1}` : title}
            draggable={false}
            style={{
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
              transition: isGesturing ? 'none' : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`max-w-full max-h-full w-auto h-auto object-contain select-none ${
              scale > 1.01 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
            }`}
          />
        )}

        {/* Prev / Next Navigation Buttons */}
        {images.length > 1 && scale <= 1.05 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToIndex(currentIndex - 1);
              }}
              aria-label="Previous image"
              className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center border border-white/15 bg-black/60 text-white hover:bg-white hover:text-black transition backdrop-blur-sm"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToIndex(currentIndex + 1);
              }}
              aria-label="Next image"
              className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center border border-white/15 bg-black/60 text-white hover:bg-white hover:text-black transition backdrop-blur-sm"
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Subtle Bottom Hint */}
      <div className="relative z-20 py-2.5 px-4 text-center text-[11px] tracking-widest uppercase text-zinc-500 border-t border-white/5 bg-black/60">
        {isVideo
          ? images.length > 1
            ? 'Use arrows to switch • Tap outside to close'
            : 'Tap outside to close'
          : images.length > 1
            ? 'Pinch or double-tap to zoom • Swipe or arrows to switch'
            : 'Pinch or double-tap to zoom • Tap outside to close'}
      </div>
    </div>
  );
}
