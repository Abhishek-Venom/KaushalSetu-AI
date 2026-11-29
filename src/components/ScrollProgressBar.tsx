import React, { useEffect, useState } from 'react';
import { useJobContext } from '../context/JobContext';
import { getPageTheme } from '../utils/pageTheme';

export const ScrollProgressBar: React.FC = () => {
  const { activeView } = useJobContext();
  const theme = getPageTheme(activeView);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
      } else {
        setProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
      }
      rafId = 0;
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeView]);

  return (
    <div
      className="fixed top-16 left-0 right-0 h-[2.5px] z-30 pointer-events-none bg-transparent overflow-hidden"
      aria-hidden="true"
    >
      <div
        className={`h-full w-full origin-left bg-gradient-to-r ${theme.progressBarClass} transition-opacity duration-200 ${
          progress > 0.01 ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
};
