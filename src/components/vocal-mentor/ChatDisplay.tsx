import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Loader2, Mic, Sparkles, User, Bot, Star, Music } from 'lucide-react';
import { AudioPlayer } from './AudioPlayer';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'loading';
  content: string; // for user: audio data URI, for assistant: feedback text
  strengths?: string;
  weaknesses?: string;
}

interface ChatDisplayProps {
  messages: ChatMessage[];
}

function AssistantMessage({ message }: { message: ChatMessage }) {
  return (
    <div className="flex items-start gap-3 md:gap-4">
      <Avatar className="h-12 w-12 border-2 border-primary/50 shadow-lg">
        <AvatarImage src="https://placehold.co/100x100.png" data-ai-hint="sound wave" alt="AI Mentor" />
        <AvatarFallback><Bot /></AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-4 rounded-xl rounded-tl-none bg-secondary/50 p-4 border border-border">
        <p className="font-bold text-primary">Mentor's Feedback</p>
        <div className="prose prose-sm md:prose-base prose-invert text-foreground max-w-none space-y-4">
          <p>{message.content}</p>
          {(message.strengths || message.weaknesses) && (
             <Card className="mt-4 bg-background/50 border-primary/20">
               <CardHeader className="p-4">
                 <CardTitle className="text-base flex items-center gap-2">
                   <Sparkles className="h-5 w-5 text-primary" />
                   Summary
                 </CardTitle>
               </CardHeader>
               <CardContent className="space-y-3 p-4 pt-0">
                 <div>
                   <h4 className="font-semibold mb-1 text-green-400">Strengths</h4>
                   <p className="text-muted-foreground text-sm">{message.strengths}</p>
                 </div>
                 <Separator />
                 <div>
                   <h4 className="font-semibold mb-1 text-amber-400">Areas for Improvement</h4>
                   <p className="text-muted-foreground text-sm">{message.weaknesses}</p>
                 </div>
               </CardContent>
             </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function UserMessage({ message }: { message: ChatMessage }) {
  return (
    <div className="flex items-start gap-3 md:gap-4 justify-end">
      <div className="flex-1 max-w-sm md:max-w-md">
        <AudioPlayer src={message.content} />
      </div>
      <Avatar className="h-12 w-12 border shadow-inner bg-secondary">
        <AvatarImage src="https://placehold.co/100x100.png" data-ai-hint="person singing" alt="User Submission" />
        <AvatarFallback><Mic /></AvatarFallback>
      </Avatar>
    </div>
  );
}

function LoadingMessage() {
    return (
        <div className="flex items-start gap-4">
            <Avatar className="h-12 w-12 border-2 border-primary/50 shadow-lg">
                 <AvatarImage src="https://placehold.co/100x100.png" data-ai-hint="sound wave" alt="AI Mentor" />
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
