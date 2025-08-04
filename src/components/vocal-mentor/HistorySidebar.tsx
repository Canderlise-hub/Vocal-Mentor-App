
'use client';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { History, PlusCircle } from 'lucide-react';
import { ScrollArea } from "../ui/scroll-area";
import type { ChatMessage } from './ChatDisplay';
import { useState } from "react";

export interface Session {
  id: string;
  userDetails: {
    name: string;
    language: string;
    musicType: string;
  };
  messages: ChatMessage[];
  timestamp: string;
}

interface HistorySidebarProps {
  sessions: Session[];
  onSelectSession: (session: Session) => void;
  onNewSession: () => void;
}

export function HistorySidebar({ sessions, onSelectSession, onNewSession }: HistorySidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (session: Session) => {
    onSelectSession(session);
    setIsOpen(false);
  }

  const handleNew = () => {
    onNewSession();
    setIsOpen(false);
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon">
          <History className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Session History</SheetTitle>
          <SheetDescription>
            Review your past mentoring sessions.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-12rem)] pr-4 mt-4">
          <div className="space-y-3">
            {sessions.length > 0 ? sessions.map(session => (
              <button
                key={session.id}
                onClick={() => handleSelect(session)}
                className="w-full text-left p-3 rounded-lg border bg-secondary/50 hover:bg-secondary transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <p className="font-semibold text-primary">{session.userDetails.name} - {session.userDetails.musicType}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(session.timestamp).toLocaleString()}
                </p>
              </button>
            )) : (
              <p className="text-center text-muted-foreground p-4">No past sessions found.</p>
            )}
          </div>
        </ScrollArea>
        <SheetFooter className="mt-4">
            <Button onClick={handleNew} className="w-full">
                <PlusCircle className="mr-2 h-4 w-4" />
                Start New Session
            </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
