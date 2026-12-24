import { CSSProperties } from "react";

// A line in the terminal. With a command it types it, without one it waits.
const Prompt = ({ command }: { command?: string }) => (
  <p className="prompt print:hidden" aria-hidden="true">
    <span className="hidden sm:inline">
      <b>you@time-flies</b>:
    </span>
    <i>~</i>${" "}
    {command ? (
      <span
        key={command}
        className="typed"
        style={{ "--letters": command.length } as CSSProperties}
      >
        {command}
      </span>
    ) : (
      <span className="cursor" />
    )}
  </p>
);

export default Prompt;
