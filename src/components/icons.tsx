type IconProps = { className?: string };

export function IconSpeaker({ className = 'ico' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M4 9.5h3.2L11 6.2v11.6l-3.8-3.3H4z" />
      <path
        d="M15.2 9.2a3.6 3.6 0 0 1 0 5.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M17.4 7a6.4 6.4 0 0 1 0 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconPause({ className = 'ico' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M7 6h3.2v12H7zM13.8 6H17v12h-3.2z" />
    </svg>
  );
}

export function IconHome({ className = 'ico' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 11.2 12 4l8 7.2V20a1 1 0 0 1-1 1h-5.2v-5.2H10.2V21H5a1 1 0 0 1-1-1z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconBook({ className = 'ico' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16.2H7.6A2.6 2.6 0 0 0 5 21.8z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M5 5.5A2.5 2.5 0 0 1 7.5 8H20" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function IconChat({ className = 'ico' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M6 16.5 4 20l4.1-1.6A8 8 0 1 0 6 16.5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconCards({ className = 'ico' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="7" y="6" width="12" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5 9.5V17a2 2 0 0 0 2 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconCheck({ className = 'ico' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.2 12.2 11 15l4.8-5.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Seal({ className = 'seal' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#1d3557" />
      <circle cx="32" cy="32" r="22" fill="none" stroke="#f6f1e7" strokeWidth="1.4" />
      <circle cx="32" cy="32" r="18" fill="#f6f1e7" />
      <circle cx="32" cy="26" r="5" fill="#e0a23a" />
      <path
        d="M20 40c4-5 8-5 12 0s8 5 12 0"
        fill="none"
        stroke="#1d3557"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M20 46c4-5 8-5 12 0s8 5 12 0"
        fill="none"
        stroke="#c4512c"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
