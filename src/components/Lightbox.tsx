import { useLayoutEffect, useRef, useState } from 'react';

type Props = { image: string; title: string; onClose: () => void };

export default function Lightbox({ image, title, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(false);
  const [closing, setClosing] = useState(false);

  const point = useRef({ x: 0.5, y: 0.5 });

  useLayoutEffect(() => {
    const el = dialog.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  const close = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onClose();
    else setClosing(true);
  };

  useLayoutEffect(() => {
    const box = area.current;
    if (!box || !zoom) return;
    const image = box.querySelector('img')!.getBoundingClientRect();
    const bounds = box.getBoundingClientRect();
    box.scrollBy({
      left: image.left + image.width * point.current.x - bounds.left - box.clientWidth / 2,
      top: image.top + image.height * point.current.y - bounds.top - box.clientHeight / 2,
    });
  }, [zoom]);

  const toggleZoom = (event: React.MouseEvent<HTMLButtonElement>) => {
    const target = event.currentTarget;
    if (target.classList.contains('viewer-picture') && event.detail > 0) {
      const rect = target.getBoundingClientRect();
      point.current = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
    } else {
      point.current = { x: 0.5, y: 0.5 };
    }
    setZoom(!zoom);
  };

  return (
    <dialog ref={dialog} className="viewer" aria-label={title + ' 大图预览'}
      data-closing={closing} onCancel={e => { e.preventDefault(); close(); }}
      onAnimationEnd={e => { if (closing && e.target === dialog.current) onClose(); }}
      onClick={e => { if (e.target === dialog.current || e.target === area.current) close(); }}>
      <div className="viewer-tools">
        <span>{title}</span>
        <button onClick={toggleZoom}>{zoom ? '适应屏幕' : '放大'}</button>
        <button aria-label="关闭预览" onClick={close}>×</button>
      </div>
      <div className="viewer-scroll" ref={area} tabIndex={0}>
        <button className="viewer-picture" data-zoom={zoom} onClick={toggleZoom} aria-label={zoom ? '缩小图片' : '放大图片'}>
          <img src={image} alt={title} />
        </button>
      </div>
    </dialog>
  );
}
