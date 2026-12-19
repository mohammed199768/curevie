import { cn } from "@/lib/utils";

export type AvatarMood = "idle" | "listening" | "thinking" | "speaking";

/**
 * The voice assistant's face: a small round avatar that shows what the assistant is doing without words. It blinks
 * when idle, a ring pulses while it listens, three dots bounce while it thinks, and its mouth moves while it talks.
 * Decorative (aria-hidden): the button or status line around it carries the words. Motion is in globals.css
 * (assistant-*), and stops under prefers-reduced-motion.
 */
export function AssistantAvatar({ mood = "idle", size = 56, className }: { mood?: AvatarMood; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      data-mood={mood}
      className={cn("assistant-avatar relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      {/* The ring: slow breathing when idle, quicker while listening. */}
      <span className="assistant-avatar-ring absolute inset-0 rounded-full bg-[#86ab62]" />
      <svg viewBox="0 0 64 64" width={size} height={size} className="relative drop-shadow-[0_6px_14px_rgba(15,79,72,0.35)]">
        <defs>
          <linearGradient id="assistant-avatar-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1b6a62" />
            <stop offset="1" stopColor="#0d4440" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="31" fill="url(#assistant-avatar-bg)" />
        {/* Headset band and ear cups. */}
        <path d="M14 33a18 18 0 0 1 36 0" fill="none" stroke="#cfe6c0" strokeWidth="3" strokeLinecap="round" />
        <rect x="9.5" y="30" width="7" height="12" rx="3.5" fill="#cfe6c0" />
        <rect x="47.5" y="30" width="7" height="12" rx="3.5" fill="#cfe6c0" />
        {/* Face. */}
        <circle cx="32" cy="35" r="14.5" fill="#f4faf1" />
        <g className="assistant-avatar-eyes" fill="#0d4440">
          <ellipse cx="26.5" cy="32.5" rx="2.1" ry="2.6" />
          <ellipse cx="37.5" cy="32.5" rx="2.1" ry="2.6" />
        </g>
        {/* Mouth: a smile at rest, an opening that moves while speaking, dots while thinking. */}
        <path className="assistant-avatar-smile" d="M26.5 39.5q5.5 4.6 11 0" fill="none" stroke="#0d4440" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse className="assistant-avatar-mouth" cx="32" cy="40.5" rx="4.2" ry="3" fill="#0d4440" />
        <g className="assistant-avatar-dots" fill="#0d4440">
          <circle cx="27" cy="40.5" r="1.5" />
          <circle cx="32" cy="40.5" r="1.5" />
          <circle cx="37" cy="40.5" r="1.5" />
        </g>
        {/* Microphone arm. */}
        <path d="M50 42v3.5a7 7 0 0 1-7 7h-4" fill="none" stroke="#cfe6c0" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="37.5" cy="52.5" r="2.6" fill="#86ab62" />
      </svg>
    </span>
  );
}
