import * as React from 'react';
import { PageFlip } from 'page-flip';

export interface PhysicalBookHandle {
  flipTo: (pageIndex: number) => void;
  flipNext: () => void;
  flipPrev: () => void;
}

interface PhysicalBookProps {
  onPageChange: (pageIndex: number) => void;
  startPage?: number;
  isCompactNav?: boolean;
  isPortraitContainer?: boolean;
  children: React.ReactNode;
}

export const PhysicalBook = React.forwardRef<PhysicalBookHandle, PhysicalBookProps>(
  (
    {
      onPageChange,
      startPage = 0,
      isCompactNav = false,
      isPortraitContainer = false,
      children,
    },
    ref,
  ) => {
    const outerRef = React.useRef<HTMLDivElement>(null);
    const stageRef = React.useRef<HTMLDivElement>(null);
    const pagesRef = React.useRef<HTMLDivElement>(null);
    const flipRef = React.useRef<PageFlip | null>(null);
    const onPageChangeRef = React.useRef(onPageChange);
    onPageChangeRef.current = onPageChange;
    const initialPageRef = React.useRef(startPage);

    // Measure the ACTUAL rendered PageFlip page slot (.stf__item) so --page-scale
    // is 100% exact across both 2-page spread AND 1-page portrait orientations.
    const syncActualSlotScale = React.useCallback(() => {
      const outer = outerRef.current;
      const stash = pagesRef.current;
      if (!outer) return;
      const samplePage =
        (Array.from(outer.querySelectorAll('.stf__item')).find(
          (el) => (el as HTMLElement).clientWidth > 0,
        ) as HTMLElement | undefined) ?? null;
      const slotW = samplePage?.clientWidth || (isPortraitContainer ? outer.clientWidth : outer.clientWidth / 2);
      const slotH = samplePage?.clientHeight || (slotW * 860) / 660;
      if (slotW <= 0 || slotH <= 0) return;
      const scale = Math.max(0.35, Math.min(1.4, Math.min(slotW / 660, slotH / 860)));
      outer.style.setProperty('--page-scale', scale.toFixed(4));
    }, [isPortraitContainer]);

    React.useEffect(() => {
      const outer = outerRef.current;
      if (!outer) return;
      syncActualSlotScale();
      const ro = new ResizeObserver(syncActualSlotScale);
      ro.observe(outer);
      return () => ro.disconnect();
    }, [syncActualSlotScale]);

    React.useEffect(() => {
      const stage = stageRef.current;
      const stash = pagesRef.current;
      if (!stage || !stash) return;

      const pageEls = Array.from(stash.children) as HTMLElement[];
      if (!pageEls.length) return;

      const mountEl = document.createElement('div');
      mountEl.className = 'w-full';
      stage.appendChild(mountEl);

      const instance = new PageFlip(mountEl, {
        width: 660,
        height: 860,
        size: 'stretch',
        // minWidth 440 -> below 880px width (e.g. 768px Tablet Portrait), PageFlip enters crisp 1-page portrait mode
        minWidth: 440,
        maxWidth: 1200,
        minHeight: 420,
        maxHeight: 1600,
        drawShadow: true,
        maxShadowOpacity: 0.4,
        showCover: true,
        mobileScrollSupport: false,
        usePortrait: true,
        startZIndex: 10,
        autoSize: true,
        clickEventForward: true,
        useMouseEvents: true,
        swipeDistance: 36,
        showPageCorners: false,
        disableFlipByClick: true,
        flippingTime: 700,
        startPage: initialPageRef.current,
      });

      instance.loadFromHTML(pageEls);

      const slotRo = new ResizeObserver(syncActualSlotScale);
      if (pageEls[0]) slotRo.observe(pageEls[0]);

      if (initialPageRef.current > 0) {
        requestAnimationFrame(() => {
          try {
            instance.turnToPage(initialPageRef.current);
          } catch {
            // Safe fallback
          }
          syncActualSlotScale();
        });
      } else {
        requestAnimationFrame(syncActualSlotScale);
      }

      const isInteractiveTarget = (target: EventTarget | null) => {
        if (!(target instanceof Element)) return false;
        return Boolean(
          target.closest(
            'button, a, input, select, textarea, label, iframe, [data-no-flip="true"], .iso-component-hit',
          ),
        );
      };

      const guardBubble = (e: Event) => {
        if (isInteractiveTarget(e.target)) {
          e.stopPropagation();
        }
      };

      for (const el of pageEls) {
        el.addEventListener('mousedown', guardBubble);
        el.addEventListener('touchstart', guardBubble);
        el.addEventListener('pointerdown', guardBubble);
      }

      instance.on('flip', (evt: { data: unknown }) => {
        if (typeof evt.data === 'number') {
          onPageChangeRef.current(evt.data);
        }
        syncActualSlotScale();
      });

      instance.on('changeOrientation', () => {
        syncActualSlotScale();
      });

      flipRef.current = instance;

      const onKeyDown = (e: KeyboardEvent) => {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'IFRAME') return;
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          instance.flipNext();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          instance.flipPrev();
        }
      };

      window.addEventListener('keydown', onKeyDown);
      return () => {
        slotRo.disconnect();
        window.removeEventListener('keydown', onKeyDown);
        for (const el of pageEls) {
          el.removeEventListener('mousedown', guardBubble);
          el.removeEventListener('touchstart', guardBubble);
          el.removeEventListener('pointerdown', guardBubble);
        }
        for (const el of pageEls) {
          el.removeAttribute('style');
          el.classList.remove('stf__item', '--left', '--right', '--simple', '--hard');
          stash.appendChild(el);
        }
        instance.destroy();
        mountEl.remove();
        flipRef.current = null;
      };
    }, [syncActualSlotScale]);

    React.useImperativeHandle(
      ref,
      () => ({
        flipTo: (pageIndex: number) => {
          flipRef.current?.flip(pageIndex, 'top');
        },
        flipNext: () => {
          flipRef.current?.flipNext('top');
        },
        flipPrev: () => {
          flipRef.current?.flipPrev('top');
        },
      }),
      [],
    );

    const bookStageWidth = isPortraitContainer
      ? 'min(90vw, calc(84dvh * 660 / 860))'
      : isCompactNav
        ? 'min(95vw, calc(87dvh * 1320 / 860))'
        : 'min(92vw, calc(94dvh * 1320 / 860))';

    return (
      <div
        ref={outerRef}
        className="book-stage-shadow relative flex items-center justify-center mx-auto"
        style={{ width: bookStageWidth }}
      >
        <div ref={stageRef} className="w-full" />
        <div ref={pagesRef} className="hidden" aria-hidden="true">
          {children}
        </div>
      </div>
    );
  },
);
