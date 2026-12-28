import Icon from "./Icon";
import { Theme } from "@/lib/themes";
import { timerPath } from "@/lib/timer";
import { useHydrated } from "@/lib/useHydrated";
import { useLocale } from "@/lib/useTexts";
import { localizePath, TEXTS } from "@/locales";
import { useEffect, useState } from "react";

interface Props {
  date: Date;
  label?: string;
  theme: Theme;
}

const ShareButtons = ({ date, label, theme }: Props) => {
  const locale = useLocale();
  const texts = TEXTS[locale].share;
  // navigator only exists in the browser
  const canShare = useHydrated() && "share" in navigator;
  const [copied, setCopied] = useState(false);
  const [showLink, setShowLink] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const url = () =>
    window.location.origin + localizePath(timerPath(date, label, theme), locale);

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
      <button className="chip" onClick={copy}>
        <Icon name={copied ? "check" : "link"} />
        {/* As wide as the longer text, so nothing moves when it changes */}
        <span className="grid text-left *:[grid-area:1/1]">
          <span className={copied ? "invisible" : ""}>{texts.copy}</span>
          <span aria-live="polite">{copied && texts.copied}</span>
        </span>
      </button>
      {canShare && (
        <button className="chip" onClick={share}>
          <Icon name="share" />
          {texts.share}
        </button>
      )}
      {showLink && (
        <input
          className="field basis-full"
          aria-label={texts.link}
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
