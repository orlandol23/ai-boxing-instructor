import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCamera } from '../../hooks/useCamera';
import { useMediaPipe } from '../../hooks/useMediaPipe';
import type { Landmark } from '../../engine/types';
import { CameraFeed } from '../Camera/CameraFeed';
import { PoseCanvas } from '../Camera/PoseCanvas';

interface LessonCameraProps {
  onSample: (timestamp: number, world: Landmark[]) => void;
  /** Running but out of sight, so it is warm when the reps begin. */
  hidden?: boolean;
}

/** Selfie camera with the skeleton on top, filling its grid cell. Frames never leave it. */
export function LessonCamera({ onSample, hidden = false }: LessonCameraProps) {
  const { t } = useTranslation();
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [video, setVideo] = useState({ width: 0, height: 0 });
  const { videoRef, facingMode, isReady, error: cameraError } = useCamera();
  const { landmarks, isLoading, error: poseError } = useMediaPipe({
    videoRef,
    isVideoReady: isReady,
    onWorldLandmarks: onSample,
  });

  useEffect(() => {
    const element = boxRef.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      setBox({ width: element.clientWidth, height: element.clientHeight });
      const { videoWidth = 0, videoHeight = 0 } = videoRef.current ?? {};
      setVideo({ width: videoWidth, height: videoHeight });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [videoRef, isReady]);

  const problem = cameraError ?? poseError;
  return (
    <div
      ref={boxRef}
      className={
        hidden
          ? 'pointer-events-none absolute h-px w-px overflow-hidden opacity-0'
          : 'relative h-full min-h-0 w-full overflow-hidden rounded-xl bg-black'
      }
    >
      <CameraFeed videoRef={videoRef} facingMode={facingMode} />
      <PoseCanvas
        landmarks={landmarks}
        width={box.width}
        height={box.height}
        facingMode={facingMode}
        videoWidth={video.width}
        videoHeight={video.height}
      />
      {(problem || isLoading || !isReady) && (
        <p role="status" className="absolute inset-x-3 bottom-3 rounded-md hud-surface p-3 text-center text-sm text-white">
          {problem ? t('lesson.camera.problem') : t('lesson.camera.starting')}
        </p>
      )}
    </div>
  );
}
