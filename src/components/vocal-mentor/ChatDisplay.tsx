import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Loader2, Mic, Sparkles, User, Bot, Star, Music, Ear } from 'lucide-react';
import { AudioPlayer } from './AudioPlayer';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'loading';
  content: string | string[]; // for user: audio data URI, for assistant: feedback text
  analysis?: string;
  score?: number;
  strengths?: string;
  weaknesses?: string;
}

interface ChatDisplayProps {
  messages: ChatMessage[];
}

function ScoreRing({ score }: { score: number }) {
    const circumference = 2 * Math.PI * 45; // 2 * pi * radius
    const strokeDashoffset = circumference - (score / 100) * circumference;

    let scoreColor = 'text-green-400';
    if (score < 50) scoreColor = 'text-red-400';
    else if (score < 75) scoreColor = 'text-amber-400';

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
                    className={scoreColor}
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
            <div className={`absolute inset-0 flex flex-col items-center justify-center ${scoreColor}`}>
                <span className="text-4xl font-bold">{score}</span>
                <span className="text-xs font-medium uppercase tracking-widest">Score</span>
            </div>
        </div>
    );
}

function AssistantMessage({ message }: { message: ChatMessage }) {
  const feedbackContent = Array.isArray(message.content) ? message.content : [message.content];
  return (
    <div className="flex items-start gap-3 md:gap-4">
      <Avatar className="h-12 w-12 border-2 border-primary/50 shadow-lg">
        <AvatarFallback><Bot /></AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-4 rounded-xl rounded-tl-none bg-secondary/50 p-4 border border-border">
        
        <div className="flex flex-col md:flex-row gap-4 items-center">
            {message.score != null && <ScoreRing score={message.score} />}
            <div className="prose prose-sm md:prose-base prose-invert text-foreground max-w-none w-full">
              {message.analysis && (
                <>
                  <div className="flex items-center gap-2 text-primary font-semibold">
                    <Ear className="h-5 w-5" />
                    <p>What I Heard</p>
                  </div>
                  <p className="text-muted-foreground italic">"{message.analysis}"</p>
                  <Separator className="my-4" />
                </>
              )}
              {(message.score != null) && <p className="text-lg font-bold text-primary">Mentor's Notes</p>}
              {feedbackContent.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
        </div>

        {(message.strengths || message.weaknesses) && (
            <>
                <Separator />
                <Card className="bg-transparent border-0 shadow-none">
                    <CardHeader className="p-0 pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary" />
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

function LoadingMessage() {
    return (
        <div className="flex items-start gap-4">
            <Avatar className="h-12 w-12 border-2 border-primary/50 shadow-lg">
                <AvatarFallback><Bot /></AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-2 text-muted-foreground pt-2">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span>Analyzing your performance...</span>
            </div>
        </div>
    )
}

export function ChatDisplay({ messages }: ChatDisplayProps) {
  return (
    <ScrollArea className="flex-1 p-4 md:p-6">
      <div className="max-w-3xl mx-auto space-y-8">
        {messages.map((msg, index) => {
          switch (msg.role) {
            case 'user':
              return <UserMessage key={index} message={msg} />;
            case 'assistant':
              return <AssistantMessage key={index} message={msg} />;
            case 'loading':
                return <LoadingMessage key={index} />;
            default:
              return null;
          }
        })}
      </div>
    </ScrollArea>
  );
}
