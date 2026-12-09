import { STRIP_OPTION } from './constants';

/** A few questions a beginner might not know how to put, one tap away. */
export function SuggestedQuestions({
  questions,
  onAsk,
}: {
  questions: string[];
  onAsk: (question: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-caption text-code-text-muted">Try</span>
      {questions.map((question) => (
        <button
          key={question}
          type="button"
          onClick={() => onAsk(question)}
          className={STRIP_OPTION}
        >
          {question}
        </button>
      ))}
    </div>
  );
}
