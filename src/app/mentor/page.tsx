
'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/vocal-mentor/Header';
import { ChatDisplay, type ChatMessage } from '@/components/vocal-mentor/ChatDisplay';
import { AudioInput } from '@/components/vocal-mentor/AudioInput';
import { getAiFeedback } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

const welcomeMessage: ChatMessage = {
    role: 'assistant',
    content: "Alright, let's hear what you've got. Record your performance or upload an audio file. I'll give you my professional, unvarnished opinion.",
    strengths: "I'll be listening for what you do well.",
    weaknesses: "And I'll identify where you can improve.",
};

export default function MentorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem('chatMessages');
      if (savedMessages) {
        // We only restore assistant messages, so the history starts with the welcome message
        // if no other assistant messages are saved.
        const parsedMessages = JSON.parse(savedMessages);
        if (Array.isArray(parsedMessages) && parsedMessages.length > 0) {
            setMessages(parsedMessages);
        } else {
            setMessages([welcomeMessage]);
        }
      } else {
        setMessages([welcomeMessage]);
      }
    } catch (error) {
        console.error("Failed to parse messages from localStorage", error);
        setMessages([welcomeMessage]);
    }
  }, []);

  useEffect(() => {
    // Filter out user messages (which contain large audio data) before saving to localStorage
    const messagesToSave = messages.filter(msg => msg.role === 'assistant');
    if (messagesToSave.length > 0) {
        // Do not save the welcome message if it is the only one.
        if (messagesToSave.length === 1 && messagesToSave[0].content.startsWith("Alright")) {
            return;
        }
        try {
            localStorage.setItem('chatMessages', JSON.stringify(messagesToSave));
        } catch (error) {
            console.error("Failed to save messages to localStorage", error);
            // This might happen if storage is full for other reasons.
            // We can notify the user or handle it silently.
            toast({
                variant: 'destructive',
                title: 'Could not save chat history',
                description: 'Your browser storage might be full.',
            });
        }
    }
  }, [messages, toast]);
  
  const handleAudioSubmit = async (audioDataUri: string) => {
    setIsLoading(true);
    const userMessage: ChatMessage = { role: 'user', content: audioDataUri };
    const loadingMessage: ChatMessage = { role: 'loading', content: '...' };

    setMessages(prev => [...prev, userMessage, loadingMessage]);

    const result = await getAiFeedback({ audioDataUri });
    
    setMessages(prev => prev.slice(0, -1)); // remove loading message

    if (result.success && result.feedback) {
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: result.feedback,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
      };
      setMessages(prev => [...prev, assistantMessage]);
    } else {
        // remove user message on failure
        setMessages(prev => prev.slice(0, -1)); 
        toast({
            variant: 'destructive',
            title: 'Yikes, an Error!',
            description: result.error || 'Something went wrong. Try again in a bit.',
        });
    }
    
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
       <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem]">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#31025933,transparent)]"></div>
      </div>
      <Header />
      <main className="flex-1 flex flex-col min-h-0">
          <ChatDisplay messages={messages} />
          <div className="sticky bottom-0 bg-gradient-to-t from-background via-background/80 to-transparent">
             <div className="max-w-3xl mx-auto px-4 pb-4">
                <AudioInput isLoading={isLoading} onAudioSubmit={handleAudioSubmit} />
             </div>
          </div>
      </main>
    </div>
  );
}
