import { CSSProperties, ReactNode } from "react";

interface Props {
  children: string;
  className?: string;
}

// The big title of a timer. It gets smaller when a word is too long for the
// screen, like "Δεκαπενταύγουστος" on a phone, instead of breaking it in two.
const Title = ({ children, className = "" }: Props): ReactNode => {
  const longest = Math.max(...children.split(/\s+/).map((word) => word.length));

  return (
    <h1
      className={`title leading-[1.05] font-bold tracking-tight text-balance break-words ${className}`}
      style={{ "--longest": longest } as CSSProperties}
    >
      {children}
    </h1>
  );
};

export default Title;
