import { useEffect, useRef, useState } from 'react';

export function useAudioPlayer(src: string) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(src);
    audioRef.current = audio;
    audio.onended = () => {
      setPlaying(false);
      setProgress(0);
    };
    audio.ontimeupdate = () => {
      if (audio.duration > 0) setProgress(audio.currentTime / audio.duration);
    };
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [src]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().catch(() => setPlaying(false));
      setPlaying(true);
    }
  };

  return { playing, progress, toggle };
}
