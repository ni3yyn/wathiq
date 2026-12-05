import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ZoomIn, ZoomOut } from 'lucide-react';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const distanceBetween = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export default function ShopImageViewer({
  src, alt = '', buttonClassName = '', mediaClassName = '', imageClassName = '',
  loading = 'lazy', decoding = 'async', fetchPriority, onError,
}) {
  const triggerImageRef = useRef(null);
  const pointersRef = useRef(new Map());
  const gestureRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const close = useCallback(() => {
    setOpen(false);setZoom(1);setOffset({ x: 0, y: 0 });
    pointersRef.current.clear();gestureRef.current = null;
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); } };
    window.addEventListener('keydown', onKeyDown, true);
    return () => { document.body.style.overflow = previousOverflow;window.removeEventListener('keydown', onKeyDown, true); };
  }, [open, close]);

  const updateHoverOrigin = (event) => {
    if (event.pointerType !== 'mouse' || !triggerImageRef.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = clamp(((event.clientX - bounds.left) / bounds.width) * 100, 0, 100);
    const y = clamp(((event.clientY - bounds.top) / bounds.height) * 100, 0, 100);
    triggerImageRef.current.style.setProperty('--shop-image-origin-x', x + '%');
    triggerImageRef.current.style.setProperty('--shop-image-origin-y', y + '%');
  };

  const handlePointerDown = (event) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = [...pointersRef.current.values()];
    gestureRef.current = points.length >= 2
      ? { mode: 'pinch', distance: distanceBetween(points[0], points[1]), zoom, offset: { ...offset } }
      : { mode: 'pan', x: event.clientX, y: event.clientY, offset: { ...offset } };
  };

  const handlePointerMove = (event) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = [...pointersRef.current.values()];
    const gesture = gestureRef.current;
    if (!gesture) return;
    if (points.length >= 2 && gesture.mode === 'pinch') {
      const nextZoom = clamp(gesture.zoom * distanceBetween(points[0], points[1]) / Math.max(1, gesture.distance), 1, 5);
      setZoom(nextZoom);
      if (nextZoom === 1) setOffset({ x: 0, y: 0 });
    } else if (points.length === 1 && zoom > 1 && gesture.mode === 'pan') {
      setOffset({ x: gesture.offset.x + event.clientX - gesture.x, y: gesture.offset.y + event.clientY - gesture.y });
    }
  };

  const handlePointerUp = (event) => {
    pointersRef.current.delete(event.pointerId);
    const remaining = [...pointersRef.current.values()];
    gestureRef.current = remaining.length
      ? { mode: 'pan', x: remaining[0].x, y: remaining[0].y, offset: { ...offset } }
      : null;
  };

  const changeZoom = (amount) => setZoom((current) => {
    const next = clamp(current + amount, 1, 5);
    if (next === 1) setOffset({ x: 0, y: 0 });
    return next;
  });

  return (
    <>
      <button type="button" className={'shop-image-viewer-trigger ' + buttonClassName}
        onClick={() => setOpen(true)} onPointerMove={updateHoverOrigin}
        aria-label={alt ? 'View full image: ' + alt : 'View full image'} aria-haspopup="dialog">
        {mediaClassName ? <div className={mediaClassName}>
          <img ref={triggerImageRef} className={imageClassName} src={src} alt={alt}
            loading={loading} decoding={decoding} fetchPriority={fetchPriority} onError={onError} />
        </div> : <img ref={triggerImageRef} className={imageClassName} src={src} alt={alt}
          loading={loading} decoding={decoding} fetchPriority={fetchPriority} onError={onError} />}
      </button>
      {open && typeof document !== 'undefined' ? createPortal(
        <div className="shop-image-viewer" role="dialog" aria-modal="true"
          aria-label={alt ? 'Full image: ' + alt : 'Full image'}
          onClick={(event) => {
            const target = event.target;
            const clickedImage = target?.closest?.('.shop-image-viewer-stage img');
            const clickedControl = target?.closest?.('.shop-image-viewer-close, .shop-image-viewer-controls');
            if (!clickedImage && !clickedControl) close();
          }}>
          <button type="button" className="shop-image-viewer-close" onClick={close} aria-label="Close image"><X size={22} strokeWidth={1.8} /></button>
          <div className="shop-image-viewer-stage">
            <img src={src} alt={alt} draggable="false"
              style={{ transform: 'translate(' + offset.x + 'px, ' + offset.y + 'px) scale(' + zoom + ')' }}
              onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp}
              onWheel={(event) => { event.preventDefault();changeZoom(event.deltaY < 0 ? .25 : -.25); }}
              onDoubleClick={() => changeZoom(zoom > 1 ? 1 - zoom : 1)} />
          </div>
          <div className="shop-image-viewer-controls" aria-label="Image zoom controls">
            <button type="button" onClick={() => changeZoom(-.25)} disabled={zoom <= 1} aria-label="Zoom out"><ZoomOut size={19} /></button>
            <span>{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => changeZoom(.25)} disabled={zoom >= 5} aria-label="Zoom in"><ZoomIn size={19} /></button>
          </div>
        </div>, document.body
      ) : null}
    </>
  );
}
