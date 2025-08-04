
'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/vocal-mentor/Header';
import { ChatDisplay, type ChatMessage } from '@/components/vocal-mentor/ChatDisplay';
import { AudioInput } from '@/components/vocal-mentor/AudioInput';
import { getAiFeedback } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { HistorySidebar, type Session } from '@/components/vocal-mentor/HistorySidebar';

export default function MentorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<{name: string, language: string, musicType: string} | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [history, setHistory] = useState<Session[]>([]);

  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    // Load history from localStorage
    const allHistory = JSON.parse(localStorage.getItem('vocalMentorHistory') || '[]');
    setHistory(allHistory);

    const sessionId = sessionStorage.getItem('vocalMentorSessionId');
    if (sessionId) {
      const currentSession = allHistory.find((s: Session) => s.id === sessionId);
      if (currentSession) {
        setUserDetails(currentSession.userDetails);
        setMessages(currentSession.messages);
        setCurrentSessionId(currentSession.id);
      } else {
        startNewSession();
      }
    } else {
      startNewSession();
    }
  }, [router]);

  const startNewSession = () => {
    try {
      const storedDetails = localStorage.getItem('vocalMentorUserDetails');
      if (storedDetails) {
        const parsedDetails = JSON.parse(storedDetails);
        setUserDetails(parsedDetails);

        const newId = `session_${Date.now()}`;
        const welcomeMessage: ChatMessage = {
          role: 'assistant',
          content: [`Welcome, ${parsedDetails.name}! I see you're ready to sing some ${parsedDetails.musicType} in ${parsedDetails.language}. I am ready to listen. Please record a raga or any song you like.`],
        };
        
        const newSession: Session = {
          id: newId,
          userDetails: parsedDetails,
          messages: [welcomeMessage],
          timestamp: new Date().toISOString(),
        };

        setMessages(newSession.messages);
        setCurrentSessionId(newId);
        sessionStorage.setItem('vocalMentorSessionId', newId);

        const allHistory = JSON.parse(localStorage.getItem('vocalMentorHistory') || '[]');
        const updatedHistory = [newSession, ...allHistory];
        localStorage.setItem('vocalMentorHistory', JSON.stringify(updatedHistory));
        setHistory(updatedHistory);
        localStorage.removeItem('vocalMentorUserDetails'); // Clear after use

      } else {
        router.push('/start');
      }
    } catch (error) {
        console.error("Failed to parse user details from localStorage", error);
        router.push('/start');
    }
  };

  const loadSession = (session: Session) => {
    setUserDetails(session.userDetails);
    setMessages(session.messages);
    setCurrentSessionId(session.id);
    sessionStorage.setItem('vocalMentorSessionId', session.id);
  }

  const updateCurrentSession = (newMessages: ChatMessage[]) => {
    setMessages(newMessages);
    if(currentSessionId) {
      const allHistory = JSON.parse(localStorage.getItem('vocalMentorHistory') || '[]');
      const sessionIndex = allHistory.findIndex((s: Session) => s.id === currentSessionId);
      if(sessionIndex !== -1) {
        allHistory[sessionIndex].messages = newMessages;
        localStorage.setItem('vocalMentorHistory', JSON.stringify(allHistory));
        setHistory(allHistory);
      }
    }
  }
  
  const handleAudioSubmit = async (audioDataUri: string) => {
    if (!userDetails || !currentSessionId) {
        toast({
            variant: 'destructive',
            title: 'Oh no!',
            description: 'Your user details are missing. Redirecting you to the start page.',
        });
        router.push('/start');
        return;
    }
    setIsLoading(true);
    const userMessage: ChatMessage = { role: 'user', content: audioDataUri };
    const loadingMessage: ChatMessage = { role: 'loading', content: '...' };

    const newMessages = [...messages, userMessage, loadingMessage];
    updateCurrentSession(newMessages);

    const result = await getAiFeedback({ 
        audioDataUri,
        ...userDetails
    });
    
    let finalMessages = newMessages.slice(0, -1); // remove loading message

    if (result.success && result.feedback) {
      if (result.languageMismatch) {
        finalMessages = finalMessages.slice(0, -1); // remove user message if lang mismatch
      }
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: result.feedback,
        score: result.score,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
      };
      finalMessages = [...finalMessages, assistantMessage];
    } else {
        finalMessages = finalMessages.slice(0, -1); // remove user message on failure
        toast({
            variant: 'destructive',
            title: 'Yikes, an Error!',
            description: result.error || 'Something went wrong. Try again in a bit.',
        });
    }
    
    updateCurrentSession(finalMessages);
    setIsLoading(false);
  };

  if (!userDetails) {
    // Render a loading state or null while redirecting
    return null;
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
       <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem]">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#31025933,transparent)]"></div>
      </div>
      <Header>
        <HistorySidebar sessions={history} onSelectSession={loadSession} onNewSession={() => router.push('/start')}/>
      </Header>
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
