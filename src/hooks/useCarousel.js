import { useEffect, useMemo, useState } from 'react';

/**
 * Shared responsive horizontal carousel state with auto-slide and smooth looping
 * whenever at least two items are present.
 */
export const useCarousel = ({
  items = [],
  autoSlideMs = 4000,
  desktopCols = 4,
} = {}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleItems, setVisibleItems] = useState(desktopCols);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) setVisibleItems(1);
      else if (window.innerWidth < 768) setVisibleItems(2);
      else if (window.innerWidth < 1024) setVisibleItems(3);
      else setVisibleItems(desktopCols);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [desktopCols]);

  // Repeat short multi-item lists so sections with <= visibleItems still slide smoothly.
  const slides = useMemo(() => {
    if (!Array.isArray(items) || items.length === 0) return [];
    if (items.length === 1 || items.length > visibleItems) return items;
    const repeated = [...items];
    while (repeated.length <= visibleItems) {
      repeated.push(...items);
    }
    return repeated;
  }, [items, visibleItems]);

  const maxIndex = Math.max(0, slides.length - visibleItems);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [currentIndex, maxIndex]);

  useEffect(() => {
    if (slides.length <= visibleItems || maxIndex === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev < maxIndex ? prev + 1 : 0));
    }, autoSlideMs);
    return () => clearInterval(interval);
  }, [slides.length, visibleItems, maxIndex, autoSlideMs]);

  const nextSlide = () => {
    setCurrentIndex(prev => (prev < maxIndex ? prev + 1 : 0));
  };

  const prevSlide = () => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : maxIndex));
  };

  return {
    slides,
    currentIndex,
    setCurrentIndex,
    visibleItems,
    maxIndex,
    nextSlide,
    prevSlide,
  };
};
