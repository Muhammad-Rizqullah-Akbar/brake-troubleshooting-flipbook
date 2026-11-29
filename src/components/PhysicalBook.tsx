import * as React from 'react';
import { PageFlip } from 'page-flip';

export interface PhysicalBookHandle {
  flipTo: (pageIndex: number) => void;
  flipNext: () => void;
  flipPrev: () => void;
}

interface PhysicalBookProps {
  onPageChange: (pageIndex: number) => void;
  children: React.ReactNode;
}

export const PhysicalBook = React.forwardRef<PhysicalBookHandle, PhysicalBookProps>(
  ({ onPageChange, children }, ref) => {
    const stageRef = React.useRef<HTMLDivElement>(null);
    const pagesRef = React.useRef<HTMLDivElement>(null);
    const flipRef = React.useRef<PageFlip | null>(null);
    const onPageChangeRef = React.useRef(onPageChange);
    onPageChangeRef.current = onPageChange;

    React.useEffect(() => {
      const stage = stageRef.current;
      const stash = pagesRef.current;
      if (!stage || !stash) return;

      const pageEls = Array.from(stash.children) as HTMLElement[];
      if (!pageEls.length) return;

      // Isolate PageFlip inside an imperative node so destroy() never removes React-managed DOM
      const mountEl = document.createElement('div');
      mountEl.className = 'w-full';
      stage.appendChild(mountEl);

      const instance = new PageFlip(mountEl, {
        width: 660,
        height: 860,
        size: 'stretch',
        minWidth: 320,
        maxWidth: 1200,
        minHeight: 420,
        maxHeight: 1600,
        drawShadow: true,
        maxShadowOpacity: 0.42,
        showCover: true,
        mobileScrollSupport: false,
        usePortrait: true,
        startZIndex: 10,
        autoSize: true,
        clickEventForward: true,
        useMouseEvents: true,
        swipeDistance: 32,
        showPageCorners: false,
        disableFlipByClick: true,
        flippingTime: 760,
      });

      instance.loadFromHTML(pageEls);

      // Bubble-phase guard on each page runs AFTER child inputs/buttons (so slider drag works)
      // and BEFORE PageFlip's distElement bubble listeners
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
        window.removeEventListener('keydown', onKeyDown);
        for (const el of pageEls) {
          el.removeEventListener('mousedown', guardBubble);
          el.removeEventListener('touchstart', guardBubble);
          el.removeEventListener('pointerdown', guardBubble);
        }
        // Rescue React-owned page nodes back into stash before PageFlip removes mountEl
        for (const el of pageEls) {
          el.removeAttribute('style');
          el.classList.remove('stf__item', '--left', '--right', '--simple', '--hard');
          stash.appendChild(el);
        }
        instance.destroy();
        mountEl.remove();
        flipRef.current = null;
      };
    }, []);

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

    return (
      <div
        className="book-stage-shadow relative flex items-center justify-center mx-auto"
        style={{ width: 'min(92vw, calc(95vh * 1320 / 860))' }}
      >
        <div
          ref={stageRef}
          className="w-full"
        />
        <div ref={pagesRef} className="hidden" aria-hidden="true">
          {children}
        </div>
      </div>
    );
  },
);
