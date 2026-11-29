import * as React from 'react';

export type LayoutMode = 'mobile-reader' | 'compact-book' | 'desktop-book';

export interface ViewportState {
  width: number;
  height: number;
  mode: LayoutMode;
  isMobileReader: boolean;
  isCompactNav: boolean;
  isPortraitContainer: boolean;
  isShortLandscape: boolean;
}

function computeViewportState(): ViewportState {
  if (typeof window === 'undefined') {
    return {
      width: 1440,
      height: 900,
      mode: 'desktop-book',
      isMobileReader: false,
      isCompactNav: false,
      isPortraitContainer: false,
      isShortLandscape: false,
    };
  }
  const width = window.innerWidth;
  const height = window.innerHeight;
  const isPortrait = height >= width;
  const isShortLandscape = !isPortrait && height <= 540;
  // Use comfortable 1-page Mobile Reader on phones (both portrait and short landscape)
  const isMobileReader = width < 768 || (width < 960 && isShortLandscape);
  // Keep navigation docked cleanly below the book on Tablet & Laptop 1024-1259 so arrows never collide
  const isCompactNav = !isMobileReader && (width < 1260 || height < 790);
  const mode: LayoutMode = isMobileReader
    ? 'mobile-reader'
    : isCompactNav
      ? 'compact-book'
      : 'desktop-book';

  return {
    width,
    height,
    mode,
    isMobileReader,
    isCompactNav,
    isPortraitContainer: isPortrait,
    isShortLandscape,
  };
}

export function useViewportMode(): ViewportState {
  const [vp, setVp] = React.useState<ViewportState>(() => computeViewportState());

  React.useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setVp(computeViewportState());
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  return vp;
}

export const BOOK_LAYOUT_CTX = React.createContext<ViewportState>(computeViewportState());

export function useBookLayout() {
  return React.useContext(BOOK_LAYOUT_CTX);
}
