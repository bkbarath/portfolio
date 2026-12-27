import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "motion/react";
import { useRef, useState, type FormEvent } from "react";
import IconComponent from "../../assets/icons/IconComponent";
import { PROFILE, SOCIALS } from "../../lib/data/profile.data";
import { useTourStep } from "../../lib/tour";
import { Magnetic, Reveal, SectionHeader, SpeechBubble } from "../atoms";

type FormState = {
  name: string;
  from: string;
  email: string;
  topic: string;
};

const EMPTY: FormState = { name: "", from: "", email: "", topic: "" };

const FIELDS: {
  key: keyof FormState;
  label: string;
  placeholder: string;
  type?: string;
  multiline?: boolean;
}[] = [
  { key: "name", label: "My name is", placeholder: "your name" },
  { key: "from", label: "and I'm from", placeholder: "company or city" },
  {
    key: "email",
    label: "Reach me at",
    placeholder: "you@example.com",
    type: "email",
  },
  {
    key: "topic",
    label: "I'd love to talk about",
    placeholder: "a project, a role, an idea…",
    multiline: true,
  },
];

/** Opens the visitor's mail app with the message already written. */
const buildMailto = (form: FormState) => {
  const subject = `Hello from ${form.name}${form.from ? ` (${form.from})` : ""}`;
  const body = [
    `Hi Barath,`,
    ``,
    form.topic,
    ``,
    `— ${form.name}`,
    form.from,
    form.email,
  ]
    .filter((line) => line !== undefined)
    .join("\n");
  return `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** The form chats back depending on what the visitor last touched. */
const reaction = (
  form: FormState,
  last: keyof FormState | null,
  sent: boolean,
  touring = false,
): string => {
  const first = form.name.trim().split(/\s+/)[0];
  if (sent) return "Wheee! It's on its way 📨";
  if (touring && !last) return "That's the tour! Your turn 👋";
  const ready =
    form.name.trim() && EMAIL_OK.test(form.email) && form.topic.trim();
  if (ready) return "All set! Swipe it ➡️";
  switch (last) {
    case "name":
      return first ? `Nice to meet you, ${first}! 👋` : "Shy? That's okay 🙈";
    case "from":
      return form.from.trim()
        ? `${form.from.trim()}? Fancy! ✨`
        : "Mystery location. Cool 🕵️";
    case "email":
      if (!form.email) return "I promise, no spam 🤞";
      return EMAIL_OK.test(form.email)
        ? "Got it. I'll write back 🤝"
        : "Hmm, that email looks… creative 🤔";
    case "topic":
      if (form.topic.length > 120) return "Ooh, a novel! Grabbing ☕";
      return form.topic.trim() ? "Go on… I'm listening ✍️" : "Don't be shy 🙂";
    default:
      return "I don't bite. Usually 🙂";
  }
};

const Contact = () => {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [lastField, setLastField] = useState<keyof FormState | null>(null);
  const touring = useTourStep() === "contact";
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    window.location.href = buildMailto(form);
    setSent(true);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <div className="flex w-full flex-col gap-6 px-4 py-6 sm:px-8 lg:px-12 lg:py-8 2xl:px-20">
      <SectionHeader
        index="04 · Contact"
        title="Contact"
        subtitle="Your vision, my code — let's connect the dots."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Fill-in-the-blanks form */}
        <Reveal from="left">
          <form
            ref={formRef}
            onSubmit={onSubmit}
            className="border-primary-grey/40 bg-primary-button-bg/40 relative flex flex-col gap-5 overflow-hidden rounded-2xl border-1 p-6 backdrop-blur-sm sm:p-8"
          >
            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <p className="text-2xl sm:text-3xl">👋 Hello there,</p>
              {/* The form's own little voice */}
              <div className="relative h-8 w-full shrink-0 sm:w-auto">
                <AnimatePresence mode="wait">
                  <SpeechBubble
                    key={reaction(form, lastField, sent, touring)}
                    text={reaction(form, lastField, sent, touring)}
                    tail="left"
                    className="bottom-0 left-0 sm:right-0 sm:left-auto"
                  />
                </AnimatePresence>
              </div>
            </div>

            {FIELDS.map((field) => (
              <label
                key={field.key}
                className="flex flex-col gap-1 text-xl sm:flex-row sm:items-baseline sm:gap-3 sm:text-2xl"
              >
                <span className="shrink-0">{field.label}</span>
                {field.multiline ? (
                  <textarea
                    required
                    rows={2}
                    value={form[field.key]}
                    onChange={(e) => {
                      setForm({ ...form, [field.key]: e.target.value });
                      setLastField(field.key);
                    }}
                    placeholder={field.placeholder}
                    className="contact-input min-h-[3.5em] resize-none"
                  />
                ) : (
                  <input
                    required={field.key !== "from"}
                    type={field.type ?? "text"}
                    value={form[field.key]}
                    onChange={(e) => {
                      setForm({ ...form, [field.key]: e.target.value });
                      setLastField(field.key);
                    }}
                    placeholder={field.placeholder}
                    autoComplete={
                      field.key === "email"
                        ? "email"
                        : field.key === "name"
                          ? "name"
                          : "organization"
                    }
                    className="contact-input"
                  />
                )}
              </label>
            ))}

            <div className="flex flex-col items-center gap-3 pt-2 sm:flex-row sm:justify-between">
              <SwipeToSend
                onComplete={() => formRef.current?.requestSubmit()}
              />
              <button
                type="submit"
                className="text-primary-grey hover:text-primary-orange cursor-pointer text-sm underline-offset-4 hover:underline"
              >
                or just press send
              </button>
            </div>

            <AnimatePresence>
              {sent && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-primary-orange text-center text-sm"
                >
                  ✓ Your mail app should open with the message ready. Thanks,{" "}
                  {form.name.split(" ")[0] || "friend"}!
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </Reveal>

        {/* Direct contact */}
        <Reveal from="right" delay={0.1} className="flex flex-col gap-4">
          <button
            type="button"
            onClick={copyEmail}
            className="group border-primary-grey/40 hover:border-primary-orange bg-primary-button-bg/40 relative flex cursor-pointer items-center gap-4 overflow-hidden rounded-2xl border-1 p-5 text-left backdrop-blur-sm transition-colors"
          >
            <span className="bg-primary-orange text-secondary-background flex h-12 w-12 shrink-0 items-center justify-center rounded-xl">
              <IconComponent iconName="mail" />
            </span>
            <span className="min-w-0">
              <span className="text-primary-grey block text-xs">
                Email · tap to copy
              </span>
              <span className="block truncate text-base sm:text-lg">
                {PROFILE.email}
              </span>
            </span>
            <AnimatePresence>
              {copied && (
                <motion.span
                  initial={{ opacity: 0, y: 10, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-primary-orange text-secondary-background absolute right-4 rounded-full px-3 py-1 text-xs"
                >
                  Copied!
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <div className="border-primary-grey/40 bg-primary-button-bg/40 flex items-center gap-4 rounded-2xl border-1 p-5 backdrop-blur-sm">
            <span className="border-primary-grey/40 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-1 text-2xl">
              📍
            </span>
            <span>
              <span className="text-primary-grey block text-xs">Based in</span>
              <span className="block">{PROFILE.location}</span>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {SOCIALS.map((social) => (
              <Magnetic key={social.label} strength={0.25} className="w-full">
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group border-primary-grey/40 hover:border-primary-orange bg-primary-button-bg/40 flex w-full flex-col items-center gap-2 rounded-2xl border-1 p-4 backdrop-blur-sm transition-all hover:-translate-y-1"
                >
                  <img
                    src={social.icon}
                    alt=""
                    className="h-8 w-8 transition-transform group-hover:scale-110"
                  />
                  <span className="text-xs">{social.label}</span>
                </a>
              </Magnetic>
            ))}
          </div>

          <div className="border-primary-orange/40 relative mt-auto overflow-hidden rounded-2xl border-1 p-5">
            <span className="absolute top-4 right-4 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-green-500" />
            </span>
            <p className="text-primary-orange text-lg">Open to opportunities</p>
            <p className="text-primary-font/80 text-sm">
              Full-stack roles, freelance builds and interesting problems.
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default Contact;

/** Drag the handle to the end to send. Falls back to a click on keyboard. */
const SwipeToSend = ({ onComplete }: { onComplete: () => void }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [maxX, setMaxX] = useState(240);
  const [done, setDone] = useState(false);
  const fill = useTransform(x, (v) => v + 52);
  const labelOpacity = useTransform(x, [0, maxX * 0.6], [1, 0]);

  const measure = () => {
    const track = trackRef.current;
    if (track) setMaxX(track.clientWidth - 56);
  };

  const reset = () =>
    animate(x, 0, { type: "spring", stiffness: 300, damping: 25 });

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (x.get() > maxX * 0.8 || info.velocity.x > 800) {
      animate(x, maxX, { type: "spring", stiffness: 300, damping: 25 });
      setDone(true);
      onComplete();
      window.setTimeout(() => {
        setDone(false);
        reset();
      }, 1800);
    } else reset();
  };

  return (
    <div
      ref={trackRef}
      onPointerEnter={measure}
      onTouchStart={measure}
      className="border-primary-grey/60 relative flex h-14 w-full max-w-xs items-center overflow-hidden rounded-xl border-1 p-1 select-none"
    >
      <motion.div
        style={{ width: fill }}
        className="from-primary-orange/40 to-primary-orange absolute inset-y-1 left-1 rounded-lg bg-gradient-to-r"
      />
      <motion.span
        style={{ opacity: labelOpacity }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center pl-10 text-lg"
      >
        {done ? "Sending…" : "Slide to send"}
        <motion.span
          animate={{ x: [0, 6, 0] }}
          transition={{ duration: 1.2, repeat: Infinity }}
          className="ml-2"
        >
          »
        </motion.span>
      </motion.span>
      <motion.button
        type="button"
        aria-label="Send message"
        onTap={() => {
          // A plain tap / Enter sends too; a finished drag is handled below.
          if (x.get() < 4) onComplete();
        }}
        drag="x"
        dragConstraints={{ left: 0, right: maxX }}
        dragElastic={0.05}
        dragMomentum={false}
        style={{ x }}
        onDragStart={measure}
        onDragEnd={onDragEnd}
        whileTap={{ scale: 1.05 }}
        className="bg-primary-orange text-secondary-background relative z-10 flex h-12 w-12 cursor-grab items-center justify-center rounded-lg shadow-md active:cursor-grabbing"
      >
        <IconComponent iconName={done ? "mail" : "rightArrow"} />
      </motion.button>
    </div>
  );
};
