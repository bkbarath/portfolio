import { useEffect, useState, type FC } from "react";

type TypewriterProps = {
  words: string[];
  className?: string;
  typeMs?: number;
  deleteMs?: number;
  holdMs?: number;
};

/** Types each word, holds it, deletes it, then moves on to the next. */
const Typewriter: FC<TypewriterProps> = ({
  words,
  className,
  typeMs = 85,
  deleteMs = 45,
  holdMs = 1600,
}) => {
  const [wordIndex, setWordIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [deleting, setDeleting] = useState(false);

  const word = words[wordIndex % words.length];

  useEffect(() => {
    const done = !deleting && length === word.length;
    const cleared = deleting && length === 0;

    const delay = done ? holdMs : deleting ? deleteMs : typeMs;
    const timer = window.setTimeout(() => {
      if (done) setDeleting(true);
      else if (cleared) {
        setDeleting(false);
        setWordIndex((i) => i + 1);
      } else setLength((l) => l + (deleting ? -1 : 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [length, deleting, word, typeMs, deleteMs, holdMs]);

  return (
    <span className={className} aria-label={words.join(", ")}>
      {/* The caret is glued to the last letter in a no-wrap span, so it can
          never end up on a line of its own. */}
      <span aria-hidden>
        {word.slice(0, Math.max(length - 1, 0))}
        <span className="whitespace-nowrap">
          {word.slice(Math.max(length - 1, 0), length)}
          <span className="bg-primary-orange ml-1 inline-block h-[0.9em] w-[3px] translate-y-[0.1em] animate-pulse" />
        </span>
      </span>
    </span>
  );
};

export default Typewriter;
