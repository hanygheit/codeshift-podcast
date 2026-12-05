/** Browser-only behaviour of the poll panel overlaid on the presentation slide. */
export interface EpisodePollPresentation {
  /** Offer only the reveal control to the host: no "Show results" or "Before vs After". */
  revealOnly?: boolean;
  /** Label of the reveal control; defaults to "🔓 Reveal answers". */
  revealLabel?: string;
  /**
   * The slide draws the poll's `code` itself. During the reveal, highlight the answer's lines and
   * show its explanation on the slide instead of in the panel. Coordinates are 1920×1080 slide units.
   */
  slideCode?: { x: number; width: number; y: number; lineHeight: number; answerY: number };
}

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
  presentation?: EpisodePollPresentation;
  /**
   * Kept only so stored votes and old `/vote` links still resolve. Archived polls are on no slide
   * and are not listed on the episode page or `/poll`.
   */
  archived?: boolean;
}
