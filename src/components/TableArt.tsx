// Tutor and student at a table: the home page's "Your room" picture, also on the parent dashboard.
export function TableArt({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="40 0 440 190" className={className}>
      <path d="M60 120h400v14H60zM96 134h14v56H96zM410 134h14v56h-14z" fill="#2B0F47" />
      <circle cx="190" cy="52" r="26" fill="#8A4B2A" /><path d="M164 52c-2-44 54-44 52 0-12-12-38-14-52 0z" fill="#1E1230" /><path d="M146 120c0-58 88-58 88 0z" fill="#3F9A70" />
      <circle cx="336" cy="70" r="21" fill="#A9683F" /><path d="M315 70c-2-36 44-36 42 0-10-10-30-11-42 0z" fill="#1E1230" /><path d="M302 120c0-44 68-44 68 0z" fill="#EE735F" />
      <path d="M238 118l30-8 30 8" fill="none" stroke="#FFFFFF" strokeWidth="8" /><path d="M60 20h44v60H60zM82 20v60M60 50h44" fill="#BFE3F5" stroke="#FFFFFF" strokeWidth="5" />
    </svg>
  );
}
