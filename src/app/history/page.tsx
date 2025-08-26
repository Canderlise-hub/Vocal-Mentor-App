
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/firebase';
import { collection, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/vocal-mentor/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

interface Session {
  id: string;
  createdAt: Timestamp;
  score: number;
  strengths: string;
  weaknesses: string;
  musicType: string;
}

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchSessions = async () => {
      try {
        const q = query(
          collection(db, 'sessions'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const userSessions = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Session[];
        setSessions(userSessions);
      } catch (error) {
        console.error("Error fetching session history:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSessions();
  }, [user, authLoading, router]);

  if (authLoading || isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
       <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem]">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#a93c8d33,transparent)]"></div>
      </div>
      <Header>
         <Button asChild variant="ghost">
            <Link href="/mentor"><ArrowLeft className="mr-2"/> Back to Mentor</Link>
        </Button>
      </Header>
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold font-headline mb-2">Session History</h1>
        <p className="text-muted-foreground mb-8">Review your past practice sessions and track your progress.</p>
        
        {sessions.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-muted-foreground">You don't have any saved sessions yet.</p>
              <Button asChild className="mt-4">
                <Link href="/mentor">Start a New Session</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {sessions.map(session => (
              <Card key={session.id} className="bg-secondary/50 border-border">
                <CardHeader className="flex flex-row justify-between items-start">
                    <div>
                        <CardTitle>
                            {session.createdAt.toDate().toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            })}
                        </CardTitle>
                        <CardDescription>
                            {session.createdAt.toDate().toLocaleTimeString()}
                        </CardDescription>
                    </div>
                    <div className="text-right">
                        <p className="text-4xl font-bold text-primary">{session.score}</p>
                        <p className="text-sm text-muted-foreground">Score</p>
                    </div>
                </CardHeader>
                 <CardContent>
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-semibold mb-1 text-green-400">Strengths</h4>
                            <p className="text-sm text-muted-foreground">{session.strengths}</p>
                        </div>
                        <div className="border-t border-border/50 my-2"></div>
                         <div>
                            <h4 className="font-semibold mb-1 text-amber-400">Areas for Improvement</h4>
                            <p className="text-sm text-muted-foreground">{session.weaknesses}</p>
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Badge variant="outline">{session.musicType}</Badge>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
