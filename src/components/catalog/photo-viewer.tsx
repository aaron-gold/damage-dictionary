import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sun,
  Contrast,
  ZoomIn,
  ZoomOut,
  Scan,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { CatalogImage } from "./types";
export function PhotoViewer({
  images,
  initialIndex,
  title,
  onClose,
}: {
  images: CatalogImage[];
  initialIndex: number;
  title: string;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initialIndex),
    [brightness, setBrightness] = useState(1),
    [contrast, setContrast] = useState(1),
    [zoom, setZoom] = useState(1),
    [box, setBox] = useState(true);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const move = (step: number) => {
    setIndex((i) => Math.max(0, Math.min(images.length - 1, i + step)));
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };
  useEffect(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem("dd_photo_adjust") ?? "{}");
      if (value && typeof value === "object") {
        if ("brightness" in value && typeof value.brightness === "number")
          setBrightness(Math.min(4, Math.max(0.2, value.brightness)));
        if ("contrast" in value && typeof value.contrast === "number")
          setContrast(Math.min(3, Math.max(0.5, value.contrast)));
      }
    } catch {
      /* Preferences are optional. */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("dd_photo_adjust", JSON.stringify({ brightness, contrast }));
    } catch {
      /* Image controls still work without preference storage. */
    }
  }, [brightness, contrast, loaded]);
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        setIndex((i) =>
          Math.max(0, Math.min(images.length - 1, i + (e.key === "ArrowLeft" ? -1 : 1))),
        );
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [images.length]);
  const image = images[index];
  if (!image) return null;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[96dvh] w-[calc(100%-1rem)] max-w-5xl gap-3 overflow-y-auto p-4">
        <DialogTitle className="pr-8">{title}</DialogTitle>
        <DialogDescription>
          {index + 1} / {images.length}
          {image.camera ? ` · ${image.camera}` : ""}
        </DialogDescription>
        <div
          className="relative flex h-[50dvh] touch-none items-center justify-center overflow-hidden bg-muted sm:h-[60dvh]"
          onWheel={(e) => {
            setZoom((z) => Math.max(1, Math.min(5, z + (e.deltaY < 0 ? 0.2 : -0.2))));
          }}
          onPointerDown={(e) => {
            if (zoom <= 1) return;
            drag.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current)
              setPan({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y });
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          <div
            className="relative w-fit max-w-full"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              cursor: zoom > 1 ? "grab" : "default",
            }}
          >
            <img
              src={image.path}
              alt={title}
              draggable={false}
              className="block max-h-[50dvh] max-w-full object-contain sm:max-h-[60dvh]"
              style={{ filter: `brightness(${brightness}) contrast(${contrast})` }}
            />
            {image.bbox && box && (
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-label="Damage bounding box"
              >
                <rect
                  x={`${image.bbox.left * 100}%`}
                  y={`${image.bbox.top * 100}%`}
                  width={`${image.bbox.width * 100}%`}
                  height={`${image.bbox.height * 100}%`}
                  className="fill-transparent stroke-ground"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              title="Previous photo"
              aria-label="Previous photo"
              disabled={index === 0}
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </Button>
            <Button
              variant="outline"
              size="icon"
              title="Next photo"
              aria-label="Next photo"
              disabled={index === images.length - 1}
              onClick={() => move(1)}
            >
              <ArrowRight />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Zoom out"
              aria-label="Zoom out"
              disabled={zoom <= 1}
              onClick={() => {
                setZoom((z) => Math.max(1, z - 0.5));
                setPan({ x: 0, y: 0 });
              }}
            >
              <ZoomOut />
            </Button>
            <span className="w-9 text-center text-xs tabular-nums">{zoom.toFixed(1)}×</span>
            <Button
              variant="ghost"
              size="icon"
              title="Zoom in"
              aria-label="Zoom in"
              disabled={zoom >= 5}
              onClick={() => setZoom((z) => Math.min(5, z + 0.5))}
            >
              <ZoomIn />
            </Button>
            {image.bbox && (
              <Button
                variant={box ? "secondary" : "ghost"}
                size="icon"
                title="Damage bounding box"
                aria-label="Toggle damage bounding box"
                aria-pressed={box}
                onClick={() => setBox(!box)}
              >
                <Scan />
              </Button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2" title="Brightness">
              <Sun className="h-4 w-4 text-muted-foreground" />
              <input
                aria-label="Brightness"
                type="range"
                min="0.2"
                max="4"
                step="0.05"
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-20 accent-brand"
              />
            </label>
            <label className="flex items-center gap-2" title="Contrast">
              <Contrast className="h-4 w-4 text-muted-foreground" />
              <input
                aria-label="Contrast"
                type="range"
                min="0.5"
                max="3"
                step="0.05"
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-20 accent-brand"
              />
            </label>
            <Button
              variant="ghost"
              size="icon"
              title="Reset photo"
              aria-label="Reset photo"
              onClick={() => {
                setBrightness(1);
                setContrast(1);
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
            >
              <RotateCcw />
            </Button>
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto py-1" aria-label="Photo thumbnails">
          {images.map((img, i) => (
            <Button
              key={`${img.path}-${i}`}
              variant={index === i ? "secondary" : "outline"}
              aria-label={`View photo ${i + 1}`}
              aria-pressed={index === i}
              className="h-12 w-16 shrink-0 overflow-hidden p-0"
              onClick={() => {
                setIndex(i);
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
            >
              <img
                src={img.path}
                alt={`Reference ${i + 1}`}
                className="h-full w-full object-contain"
                loading="lazy"
              />
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
