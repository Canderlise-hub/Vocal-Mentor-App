
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Loader2, Mic, Sparkles, Bot, Download, BarChart2, Repeat, Info, Music4, Play } from 'lucide-react';
import { AudioPlayer } from './AudioPlayer';
import { Button } from '../ui/button';
import { PitchChart, type PitchData } from './PitchChart';
import type { GenerateExerciseOutput } from '@/ai/flows/generate-exercise';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'loading';
  content: string | string[];
  score?: number;
  strengths?: string;
  weaknesses?: string;
  singingDetected?: boolean;
  pitchSummary?: string;
  pitchAnalysis?: PitchData[];
  musicType?: string;
  isPractice?: boolean;
  exercise?: GenerateExerciseOutput['exercise'];
  audioDataUri?: string;
}

interface ChatDisplayProps {
  messages: ChatMessage[];
  onStartPractice: (weaknesses: string, musicType: string) => void;
}

function ScoreRing({ score }: { score: number }) {
    const circumference = 2 * Math.PI * 45; // 2 * pi * radius
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
        <div className="relative h-28 w-28 flex-shrink-0">
            <svg className="absolute inset-0" viewBox="0 0 100 100">
                <circle
                    className="text-secondary"
                    strokeWidth="10"
                    stroke="currentColor"
                    fill="transparent"
                    r="45"
                    cx="50"
                    cy="50"
                />
                <circle
                    className="text-primary"
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="45"
                    cx="50"
                    cy="50"
                    style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 1s ease-out' }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-primary">
                <span className="text-4xl font-bold">{score}</span>
                <span className="text-xs font-medium uppercase tracking-widest">Score</span>
            </div>
        </div>
    );
}

function PracticeExercise({ exercise, audioDataUri }: { exercise: NonNullable<ChatMessage['exercise']>, audioDataUri: string }) {
  
  const handlePlayMentorAudio = () => {
    const audio = new Audio(audioDataUri);
    audio.play();
  };
  
  return (
    <Card className="bg-background/30 p-4 border-dashed border-primary">
      <CardHeader className="p-0 pb-3">
          <CardTitle className="text-base flex items-center gap-2 text-primary">
            <Repeat className="h-5 w-5" />
            {exercise.title}
          </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 p-0">
          <div className="flex items-start gap-3 text-sm p-3 rounded-lg bg-secondary/50">
            <Info className="h-4 w-4 mt-1 text-accent flex-shrink-0" />
            <p className="text-muted-foreground">{exercise.instructions}</p>
          </div>

          <div className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50">
             <Music4 className="h-5 w-5 text-accent flex-shrink-0" />
             <p className="font-mono text-foreground tracking-wider">{exercise.notes}</p>
             <Button onClick={handlePlayMentorAudio} size="icon" variant="ghost" className="ml-auto flex-shrink-0 h-9 w-9 rounded-full">
                <Play className="h-4 w-4"/>
             </Button>
          </div>
          {audioDataUri && <audio src={audioDataUri} className="hidden"></audio>}
      </CardContent>
    </Card>
  )
}

function AssistantMessage({ message, onStartPractice }: { message: ChatMessage, onStartPractice: (weaknesses: string, musicType: string) => void }) {
  const feedbackContent = Array.isArray(message.content) ? message.content[0] : message.content;
  const feedbackParagraphs = feedbackContent.split('\n').filter(p => p.trim().length > 0);
  
  const handleExport = () => {
    const date = new Date().toISOString().split('T')[0];
    const filename = `vocal-mentor-feedback-${date}.txt`;

    let content = `Vocal Mentor Feedback (${date})\n\n`;
    content += `SCORE: ${message.score || 'N/A'}\n`;
    content += `==================================\n\n`;
    content += `MENTOR'S NOTES:\n${feedbackParagraphs.join('\n\n')}\n\n`;
    content += `==================================\n\n`;
    if (message.pitchSummary) {
      content += `PITCH SUMMARY:\n${message.pitchSummary}\n\n`;
    }
    if (message.strengths) {
      content += `STRENGTHS:\n${message.strengths}\n\n`;
    }
    if (message.weaknesses) {
      content += `AREAS FOR IMPROVEMENT:\n${message.weaknesses}\n\n`;
    }

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (message.isPractice && message.exercise && message.audioDataUri) {
    return (
       <div className="flex items-start gap-3 md:gap-4">
        <Avatar className="h-12 w-12 border-2 border-primary/50 shadow-lg">
          <AvatarFallback><Bot /></AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-4 rounded-xl rounded-tl-none bg-secondary/50 p-4 border border-border">
          <p>{message.content}</p>
          <PracticeExercise exercise={message.exercise} audioDataUri={message.audioDataUri}/>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-3 md:gap-4">
      <Avatar className="h-12 w-12 border-2 border-primary/50 shadow-lg">
        <AvatarFallback><Bot /></AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-4 rounded-xl rounded-tl-none bg-secondary/50 p-4 border border-border">
        
        <div className="flex justify-between items-start">
            <div className="flex flex-col md:flex-row gap-4 items-center flex-1">
                {typeof message.score === 'number' && message.singingDetected && <ScoreRing score={message.score} />}
                <div className="prose prose-sm md:prose-base prose-invert text-foreground max-w-none w-full">
                  {(typeof message.score === 'number' && message.singingDetected) && <p className="text-lg font-bold text-primary">Mentor's Notes</p>}
                  {feedbackParagraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
            </div>
             {typeof message.score === 'number' && message.singingDetected && (
                <Button variant="ghost" size="icon" onClick={handleExport} className="ml-2 flex-shrink-0">
                    <Download className="h-5 w-5" />
                    <span className="sr-only">Export Feedback</span>
                </Button>
            )}
        </div>
        
        {message.pitchAnalysis && message.pitchAnalysis.length > 0 && (
          <>
            <Separator />
            <Card className="bg-transparent border-0 shadow-none">
              <CardHeader className="p-0 pb-3">
                  <CardTitle className="text-base flex items-center gap-2 text-primary">
                  <BarChart2 className="h-5 w-5" />
                  Pitch Analysis
                  </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-0">
                  {message.pitchSummary && <p className="text-muted-foreground text-sm">{message.pitchSummary}</p>}
                  <div className="h-48 w-full">
                     <PitchChart data={message.pitchAnalysis} />
                  </div>
              </CardContent>
            </Card>
          </>
        )}


        {(message.strengths || message.weaknesses) && (typeof message.score === 'number') && message.singingDetected && (
            <>
                <Separator />
                <Card className="bg-transparent border-0 shadow-none">
                    <CardHeader className="p-0 pb-3">
                        <CardTitle className="text-base flex items-center gap-2 text-primary">
                        <Sparkles className="h-5 w-5" />
                        Summary
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 p-0">
                        {message.strengths && <div>
                        <h4 className="font-semibold mb-1 text-green-400">Strengths</h4>
                        <p className="text-muted-foreground text-sm">{message.strengths}</p>
                        </div>}
                        {message.strengths && message.weaknesses && <Separator className="bg-border/50"/>}
                        {message.weaknesses && <div>
                        <h4 className="font-semibold mb-1 text-amber-400">Areas for Improvement</h4>
                        <p className="text-muted-foreground text-sm">{message.weaknesses}</p>
                        </div>}
                         {message.weaknesses && message.musicType && (
                            <div className="pt-2">
                                <Button onClick={() => onStartPractice(message.weaknesses!, message.musicType!)}>
                                    <Repeat className="mr-2 h-4 w-4" /> Practice This
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </>
        )}
      </div>
    </div>
  );
}

function UserMessage({ message }: { message: ChatMessage }) {
  return (
    <div className="flex items-start gap-3 md:gap-4 justify-end">
      <div className="flex-1 max-w-sm md:max-w-md">
        <AudioPlayer src={Array.isArray(message.content) ? message.content[0] : message.content} />
      </div>
      <Avatar className="h-12 w-12 border shadow-inner bg-secondary flex-shrink-0">
        <AvatarFallback><Mic /></AvatarFallback>
      </Avatar>
    </div>
  );
}

function LoadingMessage({ content }: { content: string }) {
    return (
        <div className="flex items-start gap-4">
            <Avatar className="h-12 w-12 border-2 border-primary/50 shadow-lg">
                <AvatarFallback><Bot /></AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-2 text-muted-foreground pt-2">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span>{content}</span>
            </div>
        </div>
    )
}

export function ChatDisplay({ messages, onStartPractice }: ChatDisplayProps) {
  return (
    <ScrollArea className="flex-1 p-4 md:p-6">
      <div className="max-w-3xl mx-auto space-y-8">
        {messages.map((msg, index) => {
          switch (msg.role) {
            case 'user':
              return <UserMessage key={index} message={msg} />;
            case 'assistant':
              return <AssistantMessage key={index} message={msg} onStartPractice={onStartPractice} />;
            case 'loading':
                return <LoadingMessage key={index} content={Array.isArray(msg.content) ? msg.content[0] : msg.content} />;
            default:
              return null;
          }
        })}
      </div>
    </ScrollArea>
  );
}
