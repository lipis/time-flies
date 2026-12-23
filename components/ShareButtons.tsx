import { timerPath } from "@/lib/utils";
import { useEffect, useState } from "react";

interface Props {
  date: Date;
  label?: string;
}

const ShareButtons = ({ date, label }: Props) => {
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showLink, setShowLink] = useState(false);

  // navigator only exists in the browser, so check for it after mount
  useEffect(() => {
    setCanShare("share" in navigator);
  }, []);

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
      <div className="flex justify-center gap-4 mt-1 text-sm text-gray-500">
        <button className="hover:text-blue-500" onClick={copy} aria-live="polite">
          {copied ? "Copied!" : "Copy link"}
        </button>
        {canShare && (
          <button className="hover:text-blue-500" onClick={share}>
            Share
          </button>
        )}
      </div>
      {showLink && (
        <input
          className="block w-11/12 max-w-sm m-auto mt-2 px-2 py-1 text-center text-sm bg-transparent border border-gray-700 rounded"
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
