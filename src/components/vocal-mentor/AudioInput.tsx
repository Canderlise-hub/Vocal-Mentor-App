
'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, StopCircle, Upload, Send, Loader2, FileAudio } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { Card } from '../ui/card';

interface AudioInputProps {
  isLoading: boolean;
  onAudioSubmit: (audioDataUri: string) => Promise<void>;
  isPracticeMode?: boolean;
}

export function AudioInput({ isLoading, onAudioSubmit, isPracticeMode = false }: AudioInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      setIsRecording(true);
      setAudioURL(null);
      
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          setAudioURL(reader.result as string);
        };
        audioChunksRef.current = [];
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorderRef.current.start();
    } catch (err) {
      console.error('Error starting recording:', err);
      toast({
        variant: 'destructive',
        title: 'Mic Check Failed',
        description: 'Could not start recording. Grant mic permissions and try again.',
      });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('audio/')) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        setAudioURL(reader.result as string);
      };
    } else {
      toast({
        variant: 'destructive',
        title: 'Wrong File Type',
        description: 'Please upload a valid audio file (e.g., .mp3, .wav).',
      });
    }
  };

  const handleSubmit = async () => {
    if (audioURL && !isLoading) {
      await onAudioSubmit(audioURL);
      setAudioURL(null);
    }
  };

  const placeholderText = isPracticeMode
    ? "Record your attempt at the exercise."
    : "Record a song or upload a file.";

  return (
    <Card className="p-3 rounded-2xl border-border bg-secondary/80 backdrop-blur-sm shadow-2xl shadow-primary/10">
      <div className="flex items-center gap-2">
        {audioURL && !isLoading ? (
          <div className="flex-1 flex items-center gap-2 text-sm text-green-400 p-2 bg-background/50 rounded-lg">
            <FileAudio className="h-4 w-4" />
            <span>Audio is ready to send!</span>
          </div>
        ) : isRecording ? (
           <div className="flex-1 flex items-center justify-center gap-2 text-sm text-red-400 p-2 bg-background/50 rounded-lg">
             <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></div>
             <span>Recording...</span>
           </div>
        ) : (
          <>
            <Button onClick={handleStartRecording} disabled={isLoading} variant="ghost" className="flex-1">
              <Mic className="mr-2" /> {isPracticeMode ? 'Record Your Turn' : 'Record'}
            </Button>
            {!isPracticeMode && (
              <>
                <div className="text-sm text-muted-foreground">or</div>
                <Button asChild variant="ghost" className="flex-1" disabled={isLoading}>
                  <label htmlFor="audio-upload" className="cursor-pointer flex items-center">
                    <Upload className="mr-2" /> Upload
                  </label>
                </Button>
                <input id="audio-upload" type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
              </>
            )}
          </>
        )}
        
        {isRecording ? (
           <Button onClick={handleStopRecording} variant="destructive" size="icon" className="rounded-full">
            <StopCircle />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={!audioURL || isLoading} size="icon" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-opacity">
            {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
          </Button>
        )}
      </div>
    </Card>
  );
}
