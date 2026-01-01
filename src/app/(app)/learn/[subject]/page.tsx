import { generateLearningRoadmap } from '@/ai/flows/generate-learning-roadmap';
import { Chat } from '@/components/chat';
import { Roadmap } from '@/components/roadmap';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

export default async function LearnPage({
  params,
}: {
  params: { subject: string };
}) {
  const subject = decodeURIComponent(params.subject);

  // In a real app, you would handle loading and error states.
  // We'll call the AI flow directly for this static generation.
  let roadmapData = { roadmap: '' };
  try {
    roadmapData = await generateLearningRoadmap({ subject });
  } catch (error) {
    console.error('Failed to generate learning roadmap:', error);
    // You could render an error message to the user here.
    roadmapData.roadmap = '## Error\n- Could not generate roadmap. Please try again later.';
  }

  return (
    <div className="h-[calc(100vh-6rem)] grid md:grid-cols-3 lg:grid-cols-4 gap-4">
      <Card className="md:col-span-1 lg:col-span-1 h-full flex flex-col">
        <ScrollArea className="flex-1">
          <CardContent className="p-4">
            <Roadmap roadmapString={roadmapData.roadmap} subject={subject} />
          </CardContent>
        </ScrollArea>
      </Card>
      <div className="md:col-span-2 lg:col-span-3 h-full">
        <Chat subject={subject} />
      </div>
    </div>
  );
}
