import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useVideoPlayer } from '@/lib/video';
import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';
import { Scene6 } from './video_scenes/Scene6';
import { Scene7 } from './video_scenes/Scene7';
import { Scene8 } from './video_scenes/Scene8';

export const SCENE_DURATIONS = {
  hook:     5000,  // Scene1 — intro / problem statement
  dashboard: 7000, // Scene2 — dashboard & multi-currency balances
  groups:   6500,  // Scene3 — groups & expense list
  expense:  8500,  // Scene4 — add expense, split modes, currency picker
  analytics: 9000, // Scene5 — charts: monthly spend, balances, pie
  settle:   6000,  // Scene6 — settle up
  mobile:   6500,  // Scene7 — mobile app
  outro:    5500,  // Scene8 — branding & CTA
};

const SCENE_COMPONENTS: Record<string, React.ComponentType> = {
  hook:      Scene1,
  dashboard: Scene2,
  groups:    Scene3,
  expense:   Scene4,
  analytics: Scene5,
  settle:    Scene6,
  mobile:    Scene7,
  outro:     Scene8,
};

const SCENE_BG: Record<string, string> = {
  hook:      '#0f0f0f',
  dashboard: '#ffffff',
  groups:    '#f8f9fa',
  expense:   '#f8f9fa',
  analytics: '#0f172a',
  settle:    '#f59e0b',
  mobile:    '#0f172a',
  outro:     '#fff8eb',
};

const VIRTUAL_W = 1280;
const VIRTUAL_H = 720;

export default function VideoTemplate({
  durations = SCENE_DURATIONS,
  loop = true,
  onSceneChange,
}: {
  durations?: Record<string, number>;
  loop?: boolean;
  onSceneChange?: (sceneKey: string) => void;
} = {}) {
  const { currentSceneKey } = useVideoPlayer({ durations, loop });

  useEffect(() => {
    onSceneChange?.(currentSceneKey);
  }, [currentSceneKey, onSceneChange]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      setScale(Math.min(width / VIRTUAL_W, height / VIRTUAL_H));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '');
  const SceneComponent = SCENE_COMPONENTS[baseSceneKey];
  const bg = SCENE_BG[baseSceneKey] ?? '#0f0f0f';

  return (
    <div
      ref={containerRef}
      className="w-full h-screen overflow-hidden relative"
      style={{ backgroundColor: bg }}
    >
      <div
        className="absolute top-1/2 left-1/2"
        style={{
          width: VIRTUAL_W,
          height: VIRTUAL_H,
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        <AnimatePresence initial={false} mode="wait">
          {SceneComponent && <SceneComponent key={currentSceneKey} />}
        </AnimatePresence>
      </div>
    </div>
  );
}
