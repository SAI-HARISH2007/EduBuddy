'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { Badge } from './ui/badge';

type RoadmapStep = {
  title: string;
  subTopics: string[];
};

function parseRoadmap(roadmapString: string): RoadmapStep[] {
  if (!roadmapString) return [];
  const topics = roadmapString.split('## ').filter(Boolean);
  return topics.map((topic) => {
    const lines = topic.split('\n');
    const title = lines[0].trim();
    const subTopics = lines
      .slice(1)
      .map((line) => line.replace(/^- /, '').trim())
      .filter(Boolean);
    return { title, subTopics };
  });
}

type Progress = {
  [topic: string]: {
    [subTopic: string]: boolean;
  };
};

export function Roadmap({ roadmapString, subject }: { roadmapString: string, subject: string }) {
  const roadmap = useMemo(() => parseRoadmap(roadmapString), [roadmapString]);
  const [progress, setProgress] = useState<Progress>({});
  const [activeAccordion, setActiveAccordion] = useState<string | undefined>(roadmap.length > 0 ? roadmap[0].title : undefined);

  useEffect(() => {
    const storedProgress = localStorage.getItem(`progress_${subject}`);
    if (storedProgress) {
      setProgress(JSON.parse(storedProgress));
    }
  }, [subject]);

  const handleProgressChange = (topic: string, subTopic: string, checked: boolean) => {
    const newProgress = {
      ...progress,
      [topic]: {
        ...(progress[topic] || {}),
        [subTopic]: checked,
      },
    };
    setProgress(newProgress);
    localStorage.setItem(`progress_${subject}`, JSON.stringify(newProgress));
  };
  
  const calculateTopicProgress = (topic: RoadmapStep) => {
    const subTopics = topic.subTopics;
    if (subTopics.length === 0) return 0;
    const completed = subTopics.filter(st => progress[topic.title]?.[st]).length;
    return Math.round((completed / subTopics.length) * 100);
  };

  if (roadmap.length === 0) {
    return <div>Loading roadmap...</div>;
  }

  return (
    <div>
        <h2 className="text-2xl font-bold mb-1">{subject}</h2>
        <p className="text-sm text-muted-foreground mb-4">Your personalized learning path.</p>
        <Accordion type="single" collapsible className="w-full" value={activeAccordion} onValueChange={setActiveAccordion}>
        {roadmap.map((step, index) => (
            <AccordionItem value={step.title} key={index}>
            <AccordionTrigger>
                <div className="flex flex-col items-start text-left">
                    <span className="font-semibold">{step.title}</span>
                    <span className="text-xs text-muted-foreground">{calculateTopicProgress(step)}% complete</span>
                </div>
            </AccordionTrigger>
            <AccordionContent>
                <ul className="space-y-3 pl-2">
                {step.subTopics.map((subTopic, subIndex) => (
                    <li key={subIndex} className="flex items-center space-x-2">
                    <Checkbox
                        id={`${index}-${subIndex}`}
                        checked={progress[step.title]?.[subTopic] || false}
                        onCheckedChange={(checked) => handleProgressChange(step.title, subTopic, !!checked)}
                    />
                    <Label htmlFor={`${index}-${subIndex}`} className="text-sm font-normal">
                        {subTopic}
                    </Label>
                    </li>
                ))}
                </ul>
            </AccordionContent>
            </AccordionItem>
        ))}
        </Accordion>
    </div>
  );
}
