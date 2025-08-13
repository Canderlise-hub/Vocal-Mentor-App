
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Headset, Mic, VolumeX, MicVocal } from 'lucide-react';
import Link from 'next/link';

const rules = [
  {
    icon: <Headset className="h-6 w-6 text-primary" />,
    text: 'Use a headset for better clarity.',
  },
  {
    icon: <VolumeX className="h-6 w-6 text-primary" />,
    text: 'Stay in a noise-free area.',
  },
  {
    icon: <MicVocal className="h-6 w-6 text-primary" />,
    text: 'Record only vocals (no background music).',
  },
];

export default function RulesPage() {
  const [agreed, setAgreed] = useState(false);
  const router = useRouter();

  const handleContinue = () => {
    if (agreed) {
      router.push('/start');
    }
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-background p-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem]">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,hsl(var(--accent)/.15),transparent)]"></div>
      </div>
      
      <div className="text-center mb-8">
        <Link href="/" className="flex items-center justify-center gap-3 group mb-2">
            <Mic className="h-10 w-10 text-primary group-hover:scale-110 transition-transform" />
            <h1 className="text-4xl font-bold font-headline">Vocal Mentor</h1>
        </Link>
        <p className="text-muted-foreground">Just a few guidelines before we start.</p>
      </div>

      <Card className="w-full max-w-md shadow-2xl shadow-primary/10 bg-card/95">
        <CardHeader>
          <CardTitle>Session Rules</CardTitle>
          <CardDescription>Following these will give you the best results.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {rules.map((rule, index) => (
              <li key={index} className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">{rule.icon}</div>
                <span className="text-foreground/90">{rule.text}</span>
              </li>
            ))}
          </ul>
        </CardContent>
        <CardFooter className="flex-col items-start gap-6">
          <div className="flex items-center space-x-2">
            <Checkbox id="terms" checked={agreed} onCheckedChange={(checked) => setAgreed(checked as boolean)} />
            <Label htmlFor="terms" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              I understand and agree.
            </Label>
          </div>
          <Button onClick={handleContinue} disabled={!agreed} className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-opacity">
            Continue
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
