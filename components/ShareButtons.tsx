import { timerPath } from "@/lib/timer";
import { useHydrated } from "@/lib/useHydrated";
import { useEffect, useState } from "react";

interface Props {
  date: Date;
  label?: string;
}

const ShareButtons = ({ date, label }: Props) => {
  // navigator only exists in the browser
  const canShare = useHydrated() && "share" in navigator;
  const [copied, setCopied] = useState(false);
  const [showLink, setShowLink] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const url = () => `${window.location.origin}${timerPath(date, label)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
    } catch {
      // Some browsers block the clipboard, so show the link to copy by hand
      setShowLink(true);
    }
  };

  const share = async () => {
    try {
      await navigator.share({ title: label || "Time Flies", url: url() });
    } catch {
      // The user closed the share sheet
    }
  };

  return (
    <>
      <button className="text-button" onClick={copy} aria-live="polite">
        {copied ? "Copied!" : "Copy link"}
      </button>
      {canShare && (
        <button className="text-button" onClick={share}>
          Share
        </button>
      )}
      {showLink && (
        <input
          className="field basis-full"
          aria-label="Link to this timer"
          value={url()}
          onFocus={(e) => e.target.select()}
          autoFocus
          readOnly
        />
      )}
    </>
  );
};

export default ShareButtons;
