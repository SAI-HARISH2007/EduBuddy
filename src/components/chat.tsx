'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { ChatMessage as ChatMessageType } from '@/lib/types';
import { CornerDownLeft, Frown, Mic, Paperclip, Plus, Repeat, Sparkles, ThumbsDown, ThumbsUp } from 'lucide-react';
import { adaptiveExplanation } from '@/ai/flows/adaptive-explanation';
import { cn } from '@/lib/utils';
import { useToast } from './ui/use-toast';

export function Chat({ subject }: { subject: string }) {
  const [messages, setMessages] = useState<ChatMessageType[]>([
    {
      role: 'assistant',
      content: `Hello! I'm your AI tutor for ${subject}. What topic would you like to start with?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isPending, startTransition] = useTransition();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const userAvatar = PlaceHolderImages.find((img) => img.id === 'user-avatar');
  const aiAvatar = PlaceHolderImages.find((img) => img.id === 'ai-avatar');

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handleSend = async (messageContent?: string) => {
    const content = messageContent || input;
    if (!content.trim()) return;

    const newUserMessage: ChatMessageType = { role: 'user', content };
    setMessages((prev) => [...prev, newUserMessage]);
    setInput('');

    startTransition(async () => {
      try {
        const result = await adaptiveExplanation({
          topic: subject,
          requestType: 'explain again', // Default request type for a direct question
          currentExplanation: content,
        });
        const newAiMessage: ChatMessageType = {
          role: 'assistant',
          content: result.explanation,
        };
        setMessages((prev) => [...prev, newAiMessage]);
      } catch (error) {
        const errorAiMessage: ChatMessageType = {
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
        };
        setMessages((prev) => [...prev, errorAiMessage]);
        toast({
          title: 'AI Error',
          description: 'The AI tutor failed to respond. Please check your connection and try again.',
          variant: 'destructive',
        });
      }
    });
  };

  const handleAdaptiveRequest = async (requestType: 'simplify' | 'explain again' | 'go deeper') => {
    const lastAiMessage = messages.filter(m => m.role === 'assistant').pop();
    if (!lastAiMessage) {
        toast({ title: "No explanation to adapt", description: "Ask a question first.", variant: 'destructive' });
        return;
    };
    
    startTransition(async () => {
        try {
            const result = await adaptiveExplanation({
                topic: subject,
                requestType,
                currentExplanation: lastAiMessage.content,
            });
            const newAiMessage: ChatMessageType = {
                role: 'assistant',
                content: result.explanation,
            };
            setMessages((prev) => [...prev, newAiMessage]);
        } catch (error) {
            const errorAiMessage: ChatMessageType = {
                role: 'assistant',
                content: 'Sorry, I couldn\'t adapt the explanation. Please try again.',
            };
            setMessages((prev) => [...prev, errorAiMessage]);
            toast({
                title: 'AI Error',
                description: `Failed to ${requestType} the explanation.`,
                variant: 'destructive',
            });
        }
    });
  }


  return (
    <div className="flex flex-col h-full bg-card border rounded-lg shadow-sm">
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-6">
          {messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                'flex items-start gap-3',
                message.role === 'user' ? 'justify-end' : ''
              )}
            >
              {message.role === 'assistant' && (
                <Avatar className="h-8 w-8">
                  <AvatarImage src={aiAvatar?.imageUrl} />
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  'max-w-md rounded-lg p-3 text-sm',
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                )}
              >
                {message.content}
              </div>
              {message.role === 'user' && (
                <Avatar className="h-8 w-8">
                  <AvatarImage src={userAvatar?.imageUrl} />
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {isPending && (
             <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8">
                    <AvatarImage src={aiAvatar?.imageUrl} />
                    <AvatarFallback>AI</AvatarFallback>
                </Avatar>
                <div className="max-w-md rounded-lg p-3 text-sm bg-muted animate-pulse">
                    Thinking...
                </div>
             </div>
          )}
        </div>
      </ScrollArea>
      <div className="p-4 border-t">
        <div className="flex gap-2 mb-2">
            <Button variant="outline" size="sm" onClick={() => handleAdaptiveRequest('simplify')} disabled={isPending}>Simplify</Button>
            <Button variant="outline" size="sm" onClick={() => handleAdaptiveRequest('explain again')} disabled={isPending}><Repeat className="mr-2 h-4 w-4" />Explain Again</Button>
            <Button variant="outline" size="sm" onClick={() => handleAdaptiveRequest('go deeper')} disabled={isPending}>Go Deeper</Button>
        </div>
        <div className="relative">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask a follow-up question..."
            className="pr-10"
            disabled={isPending}
          />
          <Button
            type="submit"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7"
            onClick={() => handleSend()}
            disabled={isPending || !input.trim()}
          >
            <CornerDownLeft className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
