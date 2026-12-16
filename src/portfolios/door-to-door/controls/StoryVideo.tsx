import { useEffect, useRef } from 'react';
import type { Story } from '../stories';

interface StoryVideoProps {
  video: NonNullable<Story['video']>;
  /** Whether the sheet it is on is open: it does not go on playing behind a closed one. */
  isInView: boolean;
}

/** Starts when the visitor asks for it, and loads nothing but its poster until then. */
export default function StoryVideo({ video, isInView }: StoryVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!isInView && videoRef.current?.paused === false) videoRef.current.pause();
  }, [isInView]);

  return (
    <video
      ref={videoRef}
      src={video.address}
      poster={video.poster}
      aria-label={video.description}
      className="border-ink aspect-8/5 w-full border-4"
      controls
      muted
      playsInline
      preload="none"
    />
  );
}
