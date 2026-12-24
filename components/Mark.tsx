// Also drawn on the story and the link preview, and in public/icon.svg
export const MARK_PATH =
  "M13 5.2A11 11 0 1 1 13 26.8M18 10v6.5l4 2.5M2 10.5h7M4 16h5M2 21.5h7";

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
    <path d={MARK_PATH} />
  </svg>
);

export default Mark;
