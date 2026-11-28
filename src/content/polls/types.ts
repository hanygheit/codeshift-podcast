export interface EpisodePollDefinition {
  id: string;
  title: string;
  question: string;
  code?: string[];
  options: { id: string; label: string }[];
  multiSelect: boolean;
  correctOptionIds?: string[];
  explanations: Record<string, string>;
  highlightLines?: Record<string, number[]>;
  bonus?: string[];
  compareWith?: string;
}
