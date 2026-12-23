const Mark = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 32 32"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M13 5.2A11 11 0 1 1 13 26.8" />
    <path d="M18 10v6.5l4 2.5" />
    <path d="M2 10.5h7M4 16h5M2 21.5h7" />
  </svg>
);

export default Mark;
