import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Loader2, Mic, Sparkles } from 'lucide-react';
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
    <div className="flex items-start gap-4">
      <Avatar className="border">
        <AvatarImage src="https://placehold.co/100x100.png" data-ai-hint="teacher angry" alt="Teacher" />
        <AvatarFallback>T</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <p className="font-bold mb-2">Teacher's Feedback</p>
        <div className="prose prose-invert text-foreground max-w-none space-y-4">
          <p>{message.content}</p>
          {(message.strengths || message.weaknesses) && (
             <Card className="mt-4 bg-secondary">
               <CardHeader>
                 <CardTitle className="text-lg flex items-center gap-2">
                   <Sparkles className="h-5 w-5 text-primary" />
                   Skill Summary
                 </CardTitle>
               </CardHeader>
               <CardContent className="space-y-4">
                 <div>
                   <h4 className="font-semibold mb-1">Strengths</h4>
                   <p className="text-muted-foreground">{message.strengths}</p>
                 </div>
                 <Separator />
                 <div>
                   <h4 className="font-semibold mb-1">Areas for Improvement</h4>
                   <p className="text-muted-foreground">{message.weaknesses}</p>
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
    <div className="flex items-start gap-4 justify-end">
      <div className="flex-1 max-w-md">
        <p className="font-bold mb-2 text-right">Your Submission</p>
        <AudioPlayer src={message.content} />
      </div>
      <Avatar className="border">
        <AvatarFallback><Mic /></AvatarFallback>
      </Avatar>
    </div>
  );
}

function LoadingMessage() {
    return (
        <div className="flex items-start gap-4">
            <Avatar className="border">
                <AvatarImage src="https://placehold.co/100x100.png" data-ai-hint="teacher angry" alt="Teacher" />
                <AvatarFallback>T</AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-2 text-muted-foreground pt-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Let's get this over with...</span>
            </div>
        </div>
    )
}

export function ChatDisplay({ messages }: ChatDisplayProps) {
  return (
    <ScrollArea className="flex-1 p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-8">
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
