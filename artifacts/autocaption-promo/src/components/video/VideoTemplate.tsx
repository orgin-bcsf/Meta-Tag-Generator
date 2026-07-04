import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVideoPlayer } from '@/lib/video';
import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';
import { Scene6 } from './video_scenes/Scene6';
import { Scene7 } from './video_scenes/Scene7';

export const SCENE_DURATIONS = {
  hook: 3500,
  problem: 3000,
  solution: 4500,
  magic: 5800,
  fast: 4000,
  pricing: 4000,
  outro: 4000,
};

const SCENE_COMPONENTS: Record<string, React.ComponentType> = {
  hook: Scene1,
  problem: Scene2,
  solution: Scene3,
  magic: Scene4,
  fast: Scene5,
  pricing: Scene6,
  outro: Scene7,
};

const SCENE_START_SEC: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  let cumulativeMs = 0;
  for (const [key, ms] of Object.entries(SCENE_DURATIONS)) {
    out[key] = cumulativeMs / 1000;
    cumulativeMs += ms;
  }
  return out;
})();

const AUDIO_SEEK_EPSILON_SEC = 0.18;

export default function VideoTemplate({
  durations = SCENE_DURATIONS,
  loop = true,
  muted = false,
  onSceneChange,
}: {
  durations?: Record<string, number>;
  loop?: boolean;
  muted?: boolean;
  onSceneChange?: (sceneKey: string) => void;
} = {}) {
  const { currentSceneKey } = useVideoPlayer({ durations, loop });

  useEffect(() => {
    onSceneChange?.(currentSceneKey);
  }, [currentSceneKey, onSceneChange]);

  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '') as keyof typeof SCENE_DURATIONS;
  const sceneIndex = Object.keys(SCENE_DURATIONS).indexOf(baseSceneKey);
  const SceneComponent = SCENE_COMPONENTS[baseSceneKey];

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.45;
    const targetTime = SCENE_START_SEC[baseSceneKey] ?? 0;
    if (Math.abs(audio.currentTime - targetTime) > AUDIO_SEEK_EPSILON_SEC) {
      audio.currentTime = targetTime;
    }
    audio.play().catch(() => {});
  }, [currentSceneKey, baseSceneKey, muted]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-bg-light">
      {/* Persistent Background Layer */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute w-[800px] h-[800px] rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--color-primary), transparent)' }}
          animate={{
            x: ['-10%', '60%', '20%'],
            y: ['10%', '50%', '30%'],
            scale: [1, 1.3, 0.9]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute w-[600px] h-[600px] rounded-full opacity-20 blur-3xl right-0 bottom-0"
          style={{ background: 'radial-gradient(circle, var(--color-secondary), transparent)' }}
          animate={{
            x: ['10%', '-40%', '5%'],
            y: ['-10%', '-50%', '-20%']
          }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Persistent Midground Layer */}
      <motion.div
        className="absolute w-32 h-32 border-4 border-primary rounded-2xl z-0"
        animate={{
          x: ['80vw', '10vw', '70vw', '20vw', '85vw', '50vw', '10vw'][sceneIndex] || '50vw',
          y: ['20vh', '70vh', '15vh', '60vh', '40vh', '10vh', '80vh'][sceneIndex] || '50vh',
          rotate: [15, -25, 45, -15, 60, -45, 10][sceneIndex] || 0,
          scale: [1, 1.5, 0.8, 1.2, 0.9, 1.4, 1][sceneIndex] || 1,
          opacity: sceneIndex === 3 ? 0 : 0.4
        }}
        transition={{ duration: 1.5, type: 'spring', stiffness: 100, damping: 20 }}
      />
      <motion.div
        className="absolute w-16 h-16 bg-secondary rounded-full blur-md z-0"
        animate={{
          x: ['10vw', '80vw', '20vw', '75vw', '15vw', '80vw', '90vw'][sceneIndex] || '10vw',
          y: ['70vh', '20vh', '80vh', '30vh', '70vh', '85vh', '15vh'][sceneIndex] || '70vh',
          scale: [1, 0.5, 1.5, 0.8, 1.2, 1, 1.5][sceneIndex] || 1,
          opacity: sceneIndex === 3 ? 0 : 0.5
        }}
        transition={{ duration: 1.2, type: 'spring', stiffness: 120, damping: 20 }}
      />

      <AnimatePresence mode="popLayout">
        {SceneComponent && <SceneComponent key={currentSceneKey} />}
      </AnimatePresence>

      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}audio/bg_music.mp3`}
        preload="auto"
        autoPlay
        muted={muted}
      />
    </div>
  );
}
