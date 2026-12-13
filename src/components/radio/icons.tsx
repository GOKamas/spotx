// Μικρά SVG icons — ένα σημείο για όλο το site
type P = { className?: string; size?: number };

export const PlayIcon = ({ className, size = 20 }: P) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 3.5v17L20.5 12z" fill="currentColor" />
  </svg>
);

export const StopIcon = ({ className, size = 20 }: P) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <rect x="4.5" y="4.5" width="15" height="15" fill="currentColor" />
  </svg>
);

export const PlaylistIcon = ({ className, size = 20 }: P) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3.5" y="5.5" width="13" height="15" stroke="currentColor" strokeWidth="1.6" />
    <path d="M6.5 10h7M6.5 13h7M6.5 16h7" stroke="currentColor" strokeWidth="1.6" />
    <path d="M19 1.5v6M16 4.5h6" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const ChatIcon = ({ className, size = 22 }: P) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M4 4h16v12H9l-5 4z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M8 9h8M8 12h5" stroke="currentColor" strokeWidth="2" />
  </svg>
);

export const CloseIcon = ({ className, size = 18 }: P) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.4" />
  </svg>
);

export const MinimizeIcon = ({ className, size = 18 }: P) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 18h14" stroke="currentColor" strokeWidth="2.6" />
  </svg>
);

export const VolumeIcon = ({ className, size = 18, muted = false }: P & { muted?: boolean }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
    {muted ? (
      <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" />
    ) : (
      <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" stroke="currentColor" strokeWidth="2" />
    )}
  </svg>
);
