import {
  DECISIONS,
  VERDICT_POLLS,
  WARMUP_POLL,
  optionLabel,
  type DiscussionPoll,
} from "../ep006-design-review";
import type { EpisodePollDefinition } from "./types";

/**
 * Design-review polls are opinions, not quizzes: none has a correct answer. The recommended
 * road is shown on the slide that follows each decision, and "differing is not failing".
 */
const discussion = (poll: DiscussionPoll): EpisodePollDefinition => ({
  id: poll.id,
  title: poll.title,
  question: poll.question,
  options: poll.options.map((label, i) => ({
    id: String.fromCharCode(97 + i),
    label: optionLabel(i, label),
  })),
  multiSelect: poll.multiSelect ?? false,
  explanations: {},
});

export const EP006_POLLS: EpisodePollDefinition[] = [
  discussion(WARMUP_POLL),
  ...DECISIONS.flatMap((decision, n) => [
    {
      id: decision.key,
      title: `Decision ${n + 1} · ${decision.label}: Which Road?`,
      question: decision.question,
      options: decision.options.map((option, i) => ({
        id: option.id,
        label: optionLabel(i, option.name),
      })),
      multiSelect: false,
      explanations: {},
    },
    ...decision.discuss.map(discussion),
  ]),
  ...VERDICT_POLLS.map(discussion),
];

export default EP006_POLLS;
