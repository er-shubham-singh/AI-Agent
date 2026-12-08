import { cn } from '@/lib/utils';

type IconProps = {
  className?: string;
};

/** Timer / clock with circulating minute & second needles inside a steady dial. */
export function AnimatedTimerIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <circle
        cx="14"
        cy="14.5"
        r="9"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M11.5 3.5H16.5M14 3.5V5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <g className="animate-needle-spin-slow" style={{ transformOrigin: '14px 14.5px' }}>
        <line
          x1="14"
          y1="14.5"
          x2="17.8"
          y2="14.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
      <g className="animate-needle-spin" style={{ transformOrigin: '14px 14.5px' }}>
        <line
          x1="14"
          y1="14.5"
          x2="14"
          y2="8.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
      <circle cx="14" cy="14.5" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** Inbox with floating ticket card and pulsing live indicator (no outer zoom). */
export function AnimatedInboxIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <path
        d="M4.5 14.5L7.5 6.5H20.5L23.5 14.5V21.5C23.5 22.6 22.6 23.5 21.5 23.5H6.5C5.4 23.5 4.5 22.6 4.5 21.5V14.5Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 14.5H10L11.6 17.2H16.4L18 14.5H23.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="9.5"
        y="9"
        width="9"
        height="3"
        rx="1.2"
        fill="currentColor"
        fillOpacity="0.32"
        className="animate-layer-top"
      />
      <circle cx="21.5" cy="6.5" r="2" fill="currentColor" className="animate-pulse" />
    </svg>
  );
}

/** Workflow nodes with animated connection flow along the connector line. */
export function AnimatedWorkflowIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4.5"
        width="7.5"
        height="7.5"
        rx="2.2"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <rect
        x="16.5"
        y="16"
        width="7.5"
        height="7.5"
        rx="2.2"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <rect
        x="16.5"
        y="4.5"
        width="7.5"
        height="7.5"
        rx="3.75"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M11.5 8.25H16.5M7.75 12V17.5C7.75 18.88 8.87 20 10.25 20H16.5"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M11.5 8.25H16.5M7.75 12V17.5C7.75 18.88 8.87 20 10.25 20H16.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        className="animate-stroke-flow"
      />
      <circle cx="20.25" cy="8.25" r="1.4" fill="currentColor" className="animate-pulse" />
    </svg>
  );
}

/** Sparkles with rotating & twinkling inner star accents inside a steady frame. */
export function AnimatedSparklesIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <path
        d="M12.5 4.5L14.3 9.7L19.5 11.5L14.3 13.3L12.5 18.5L10.7 13.3L5.5 11.5L10.7 9.7L12.5 4.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <g className="animate-twinkle-1">
        <path
          d="M21 5V9M19 7H23"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </g>
      <g className="animate-twinkle-2">
        <path
          d="M20.5 17.5V22.5M18 20H23"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/** Shield with animated inner checkmark pulse (outline remains steady). */
export function AnimatedShieldIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <path
        d="M14 3.5L22.5 6.8V13.2C22.5 18.7 18.8 22.9 14 24.5C9.2 22.9 5.5 18.7 5.5 13.2V6.8L14 3.5Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M10.4 14.2L12.9 16.7L17.8 11.4"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.4 14.2L12.9 16.7L17.8 11.4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-stroke-flow"
      />
    </svg>
  );
}

/** Document with animated laser scan beam inside steady page bounds. */
export function AnimatedScanIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <path
        d="M7.5 4.5H16.5L21 9V22.5C21 23.3 20.3 24 19.5 24H7.5C6.7 24 6 23.3 6 22.5V6C6 5.2 6.7 4.5 7.5 4.5Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 15.5H17.5M9.5 19H14.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="5"
        y1="9.5"
        x2="22"
        y2="9.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="animate-scan-beam"
      />
    </svg>
  );
}

/** AI CPU core with pulsing inner core and signal pins. */
export function AnimatedCpuIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <rect
        x="7"
        y="7"
        width="14"
        height="14"
        rx="3.2"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="10.8"
        y="10.8"
        width="6.4"
        height="6.4"
        rx="1.5"
        fill="currentColor"
        fillOpacity="0.35"
        stroke="currentColor"
        strokeWidth="1.4"
        className="animate-pulse"
      />
      <path
        d="M11 3.8V6.8M17 3.8V6.8M11 21.2V24.2M17 21.2V24.2M3.8 11H6.8M3.8 17H6.8M21.2 11H24.2M21.2 17H24.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        className="animate-pulse"
      />
    </svg>
  );
}

/** Isometric stacked layers that breathe vertically in place. */
export function AnimatedLayersIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <path
        d="M14 5L23 9.5L14 14L5 9.5L14 5Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        className="animate-layer-top"
      />
      <path
        d="M5 14L14 18.5L23 14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 18.5L14 23L23 18.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-layer-bottom"
      />
    </svg>
  );
}

/** Orbiting telemetry pulse icon with circulating satellite dot. */
export function AnimatedOrbitIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="3" fill="currentColor" className="animate-pulse" />
      <g className="animate-spin-slow" style={{ transformOrigin: '14px 14px' }}>
        <circle
          cx="14"
          cy="14"
          r="9"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeDasharray="4 3.5"
        />
        <circle cx="14" cy="5" r="2" fill="currentColor" />
      </g>
    </svg>
  );
}

/** Activity / gauge pulse with flowing ECG waveform inside steady frame. */
export function AnimatedActivityIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="5.5"
        width="20"
        height="17"
        rx="4"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M6.5 14.5H10L12.2 9.5L15.6 18.5L18 14.5H21.5"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 14.5H10L12.2 9.5L15.6 18.5L18 14.5H21.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-stroke-flow"
      />
    </svg>
  );
}

/** Mail / message icon with animated envelope flap & pulsing dot. */
export function AnimatedMailIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="6.5"
        width="20"
        height="15"
        rx="3"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M5 8L14 14.8L23 8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-mail-flap"
      />
      <circle cx="21.5" cy="7" r="2" fill="currentColor" className="animate-pulse" />
    </svg>
  );
}

/** Security lock with pulsing inner keyhole indicator. */
export function AnimatedLockIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <rect
        x="6"
        y="12"
        width="16"
        height="11.5"
        rx="3"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M9.5 12V8.8C9.5 6.4 11.5 4.5 14 4.5C16.5 4.5 18.5 6.4 18.5 8.8V12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="animate-layer-top"
      />
      <circle cx="14" cy="17.6" r="1.7" fill="currentColor" className="animate-pulse" />
    </svg>
  );
}

/** Speedometer / gauge icon with ticking needle inside steady dial. */
export function AnimatedGaugeIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <path
        d="M5.5 18.5A9.5 9.5 0 1 1 22.5 18.5"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <g className="animate-needle-tick">
        <line
          x1="14"
          y1="17"
          x2="14"
          y2="9.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
      <circle cx="14" cy="17" r="1.8" fill="currentColor" />
    </svg>
  );
}

/** Warehouse bay with lifting shutter door & active slot pulse. */
export function AnimatedWarehouseIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <path
        d="M3.5 11.5L14 5L24.5 11.5V22.5C24.5 23.1 24.1 23.5 23.5 23.5H4.5C3.9 23.5 3.5 23.1 3.5 22.5V11.5Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <rect
        x="8"
        y="13"
        width="12"
        height="10.5"
        rx="1"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8.5 16H19.5M8.5 19.2H19.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="animate-layer-top"
      />
      <circle cx="14" cy="9.5" r="1.3" fill="currentColor" className="animate-pulse" />
    </svg>
  );
}

/** Receipt / invoice with flowing ledger lines & refund pulse. */
export function AnimatedReceiptIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <path
        d="M6.5 4.5H21.5V23.5L18.5 21.5L15.5 23.5L12.5 21.5L9.5 23.5L6.5 21.5V4.5Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M10 9.5H18M10 13.5H18M10 17.5H14.5"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M10 9.5H18M10 13.5H18M10 17.5H14.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        className="animate-stroke-flow"
      />
      <circle cx="17.5" cy="17.5" r="1.4" fill="currentColor" className="animate-pulse" />
    </svg>
  );
}

/** Document audit with scanning magnifier sweeping over lines. */
export function AnimatedAuditIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <path
        d="M7 4.5H16L20.5 9V22.5C20.5 23.1 20.1 23.5 19.5 23.5H7C6.4 23.5 6 23.1 6 22.5V5.5C6 4.9 6.4 4.5 7 4.5Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M9 11H16.5M9 14.5H13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <g className="animate-layer-top">
        <circle
          cx="17.5"
          cy="17"
          r="3.8"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <path
          d="M20.3 19.8L22.8 22.3"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/** Users / role-access icon with pulsing permission ring. */
export function AnimatedUsersIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <circle
        cx="11.5"
        cy="10"
        r="3.4"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M5 22C5 18.6 7.9 16 11.5 16C15.1 16 18 18.6 18 22"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="19.8" cy="10.8" r="2.3" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M19.5 16.4C21.8 16.9 23.5 18.8 23.5 21.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="animate-pulse"
      />
      <circle cx="21.5" cy="6.5" r="1.7" fill="currentColor" className="animate-twinkle-1" />
    </svg>
  );
}

/** Admin key icon with subtle key-turn motion and pulsing keyhole dot. */
export function AnimatedKeyIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <g className="animate-needle-tick" style={{ transformOrigin: '9.5px 14px' }}>
        <circle
          cx="9.5"
          cy="14"
          r="4.5"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M14 14H23.5M20 14V17.5M23 14V16.8"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <circle cx="9.5" cy="14" r="1.4" fill="currentColor" className="animate-pulse" />
    </svg>
  );
}

/** Verified agent badge with slowly rotating outer seal and flowing check. */
export function AnimatedBadgeCheckIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <g className="animate-spin-slow" style={{ transformOrigin: '14px 14px' }}>
        <circle
          cx="14"
          cy="14"
          r="9"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeDasharray="4.5 2.8"
        />
      </g>
      <path
        d="M10.2 14.3L12.8 16.9L17.9 11.5"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.2 14.3L12.8 16.9L17.9 11.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-stroke-flow"
      />
    </svg>
  );
}

/** Open book / viewer icon with flowing read lines inside steady covers. */
export function AnimatedBookIcon({ className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <path
        d="M4.5 7.5C4.5 6.4 5.4 5.5 6.5 5.5H12C13.1 5.5 14 6.4 14 7.5V21.5C14 20.6 13.1 19.8 12 19.8H6.5C5.4 19.8 4.5 19 4.5 18V7.5Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M23.5 7.5C23.5 6.4 22.6 5.5 21.5 5.5H16C14.9 5.5 14 6.4 14 7.5V21.5C14 20.6 14.9 19.8 16 19.8H21.5C22.6 19.8 23.5 19 23.5 18V7.5Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 10.2H11M7.5 13.5H11M17 10.2H20.5M17 13.5H20.5"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M7.5 10.2H11M7.5 13.5H11M17 10.2H20.5M17 13.5H20.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="animate-stroke-flow"
      />
    </svg>
  );
}

/** Bell icon with internal swinging bell body, clapper, and active wave pulses (no outer zoom). */
export function AnimatedBellIcon({
  className = 'size-5',
  active = false,
}: IconProps & { active?: boolean }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <path
        d="M5.2 9.2C4.2 10.6 3.7 12.2 3.7 13.9M22.8 9.2C23.8 10.6 24.3 12.2 24.3 13.9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        className={active ? 'animate-bell-wave' : 'opacity-0 transition-opacity group-hover:opacity-60'}
      />
      <g className={active ? 'animate-bell-ring' : 'animate-bell-ring-subtle'}>
        <path
          d="M14 4.2V5.4"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M8.5 12.2C8.5 9.1 10.9 6.6 14 6.6C17.1 6.6 19.5 9.1 19.5 12.2V16.4L21.3 18.8C21.6 19.2 21.3 19.8 20.8 19.8H7.2C6.7 19.8 6.4 19.2 6.7 18.8L8.5 16.4V12.2Z"
          fill="currentColor"
          fillOpacity={active ? '0.18' : '0.1'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M11.8 21.6C12.2 22.8 13.1 23.4 14 23.4C14.9 23.4 15.8 22.8 16.2 21.6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className={active ? 'animate-bell-clapper' : 'animate-bell-clapper-subtle'}
        />
      </g>
    </svg>
  );
}
