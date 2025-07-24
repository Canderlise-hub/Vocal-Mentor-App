'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, StopCircle, Upload, Send, Loader2, FileAudio } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card } from '../ui/card';

interface AudioInputProps {
  isLoading: boolean;
  onAudioSubmit: (audioDataUri: string) => Promise<void>;
}

export function AudioInput({ isLoading, onAudioSubmit }: AudioInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRecording(true);
      setAudioURL(null);
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          setAudioURL(reader.result as string);
        };
        audioChunksRef.current = [];
        stream.getTracks().forEach(track => track.stop()); // Stop the microphone access
      };
      mediaRecorderRef.current.start();
    } catch (err) {
      console.error('Error starting recording:', err);
      toast({
        variant: 'destructive',
        title: 'Recording Error',
        description: 'Could not start recording. Please ensure microphone permissions are granted.',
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
        title: 'Invalid File',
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

  return (
    <Card className="p-4 rounded-t-xl rounded-b-none border-x-0 border-b-0">
      <div className="flex items-center gap-2">
        {isRecording ? (
          <Button onClick={handleStopRecording} variant="destructive" className="flex-1">
            <StopCircle className="mr-2 h-4 w-4" />
            Stop Recording
          </Button>
        ) : (
          <Button onClick={handleStartRecording} disabled={isLoading} variant="outline" className="flex-1">
            <Mic className="mr-2 h-4 w-4" />
            Record
          </Button>
        )}
        
        <div className="text-sm text-muted-foreground">or</div>
        
        <Button asChild variant="outline" className="flex-1" disabled={isLoading}>
          <label htmlFor="audio-upload" className="cursor-pointer">
            <Upload className="mr-2 h-4 w-4" />
            Upload File
          </label>
        </Button>
        <input id="audio-upload" type="file" accept="audio/wav,audio/mpeg,audio/mp3,audio/x-m4a,audio/*" onChange={handleFileUpload} className="hidden" />

        <Button onClick={handleSubmit} disabled={!audioURL || isLoading} size="icon">
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </div>
      {audioURL && !isLoading && (
        <div className="mt-4 flex items-center gap-2 text-sm text-green-400 p-2 bg-secondary rounded-lg">
          <FileAudio className="h-4 w-4" />
          <span>Audio ready for submission.</span>
        </div>
      )}
      {isRecording && (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-destructive p-2 bg-secondary rounded-lg">
            <div className="h-2 w-2 rounded-full bg-destructive animate-pulse"></div>
            <span>Recording...</span>
        </div>
      )}
    </Card>
  );
}
