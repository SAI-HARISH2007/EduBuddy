export type RoadmapStep = {
  title: string;
  subTopics: {
    name: string;
    completed: boolean;
  }[];
};

export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};
