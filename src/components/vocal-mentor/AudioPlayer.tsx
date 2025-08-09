
'use client';

import { Play, Pause } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface AudioPlayerProps {
  src: string;
}

export function AudioPlayer({ src }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      const setAudioData = () => {
        setDuration(audio.duration);
        setCurrentTime(audio.currentTime);
      };

      const setAudioTime = () => setCurrentTime(audio.currentTime);

      audio.addEventListener('loadeddata', setAudioData);
      audio.addEventListener('timeupdate', setAudioTime);
      audio.addEventListener('ended', () => setIsPlaying(false));

      return () => {
        audio.removeEventListener('loadeddata', setAudioData);
        audio.removeEventListener('timeupdate', setAudioTime);
        audio.removeEventListener('ended', () => setIsPlaying(false));
      };
    }
  }, []);

  const togglePlayPause = () => {
    if (audioRef.current) {
        if (audioRef.current.muted) {
            audioRef.current.muted = false;
        }
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };
  
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const progressBar = progressBarRef.current;
    const audio = audioRef.current;
    if (progressBar && audio) {
        const rect = progressBar.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const newTime = (clickX / rect.width) * duration;
        audio.currentTime = newTime;
        setCurrentTime(newTime);
    }
  };


  const formatTime = (time: number) => {
    if (isNaN(time) || time === Infinity) {
      return '0:00';
    }
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-3 rounded-xl bg-secondary/50 p-3 shadow-inner">
      <audio ref={audioRef} src={src} preload="metadata"></audio>
      <Button onClick={togglePlayPause} variant="ghost" size="icon" className="h-9 w-9 flex-shrink-0 rounded-full bg-background/50 hover:bg-gradient-to-r from-primary/20 to-accent/20">
        {isPlaying ? <Pause className="h-4 w-4 text-gradient" /> : <Play className="h-4 w-4 text-gradient" />}
      </Button>
      <div 
        ref={progressBarRef}
        onClick={handleProgressClick}
        className="relative h-1.5 flex-grow bg-background/50 rounded-full cursor-pointer group"
      >
        <div
          className="absolute h-1.5 bg-gradient-to-r from-primary to-accent rounded-full"
          style={{ width: `${(currentTime / duration) * 100 || 0}%` }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-accent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      </div>
      <span className="text-xs text-muted-foreground w-20 text-center font-mono">{formatTime(currentTime)}/{formatTime(duration)}</span>
    </div>
  );
}
