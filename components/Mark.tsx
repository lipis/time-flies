// A clock whose hands are a bird, at about ten past ten. One path to fill with
// "evenodd", so that the bird and the hours are holes. Also drawn on the story
// and the link preview, and in public/icon.svg.
export const MARK_PATH =
  "M16 1a15 15 0 1 1 0 30a15 15 0 0 1 0-30ZM7 13.9C10.2 10.2 14.3 11 16.1 15.6C17.6 9.9 20.9 7.1 25.4 8.2C26.1 8.4 26.1 9.2 25.5 9.5C21.8 10.8 19.4 13.9 18.2 19.1C17.7 21.2 14.8 21.3 14 19.3C12.7 15.7 10.9 13.9 7.6 14.9C6.9 15 6.5 14.4 7 13.9ZM16 3.8a1.3 1.3 0 1 1 0 2.6a1.3 1.3 0 0 1 0-2.6ZM26.9 14.7a1.3 1.3 0 1 1 0 2.6a1.3 1.3 0 0 1 0-2.6ZM16 25.6a1.3 1.3 0 1 1 0 2.6a1.3 1.3 0 0 1 0-2.6ZM5.1 14.7a1.3 1.3 0 1 1 0 2.6a1.3 1.3 0 0 1 0-2.6Z";

const Mark = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 32 32"
    className={className}
    fill="currentColor"
    aria-hidden="true"
  >
    <path fillRule="evenodd" d={MARK_PATH} />
  </svg>
);

export default Mark;
