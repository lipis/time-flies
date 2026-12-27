import { drawStory, Story, STORY_HEIGHT, STORY_WIDTH } from "@/lib/story";
import { Theme } from "@/lib/themes";
import { UNITS } from "@/lib/timer";
import { useTexts } from "@/lib/useTexts";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import UnitName from "./UnitName";

// Phones can hand a picture straight to Instagram, most computers can't
const canShareImages = () =>
  !!navigator.canShare?.({
    files: [new File([""], "story.png", { type: "image/png" })],
  });

interface Props {
  date: Date;
  label: string;
  theme: Theme;
}

interface SnapshotProps extends Props {
  moment: Date;
  onClose: () => void;
}

const Snapshot = ({
  date,
  label,
  theme,
  moment,
  onClose,
}: SnapshotProps) => {
  const texts = useTexts();
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [unit, setUnit] = useState<Story["unit"]>("all");
  const [file, setFile] = useState<File | null>(null);
  const [canShare] = useState(canShareImages);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  // The file has to be ready before the click: browsers only open the share
  // sheet right after one
  useEffect(() => {
    let stale = false;

    const draw = async () => {
      const element = canvas.current;
      const context = element?.getContext("2d");
      if (!element || !context) return;

      const { fontFamily } = getComputedStyle(element);
      await Promise.all(
        [500, 600, 700].map((weight) =>
          document.fonts.load(`${weight} 84px ${fontFamily}`, `${label} 0aα`)
        )
      ).catch(() => {});
      if (stale) return;

      await drawStory(context, fontFamily, {
        date,
        label,
        moment,
        unit,
        theme,
        texts,
      });
      if (stale) return;
      element.toBlob((blob) => {
        if (stale || !blob) return;
        setFile(new File([blob], "time-flies.png", { type: "image/png" }));
      }, "image/png");
    };

    draw();
    return () => {
      stale = true;
    };
  }, [date, label, moment, unit, theme, texts]);

  const share = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file] });
    } catch {
      // The user closed the share sheet
    }
  };

  const save = () => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  return (
    <dialog
      ref={dialog}
      className="m-auto w-[min(calc(100%-1.5rem),40rem)] rounded-3xl border border-line bg-paper p-5 text-ink backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:p-6 print:hidden"
      aria-labelledby="story-title"
      onClose={onClose}
      onClick={(event) => {
        // Only the backdrop: the content is in the div below
        if (event.target === dialog.current) dialog.current.close();
      }}
    >
      <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:gap-7">
        <canvas
          ref={canvas}
          width={STORY_WIDTH}
          height={STORY_HEIGHT}
          className="mx-auto h-[clamp(9rem,calc(100dvh-28rem),30rem)] rounded-2xl outline outline-line sm:h-[min(75dvh,32rem)]"
          role="img"
          aria-label={texts.story.preview}
        />
        <div className="flex flex-col justify-center">
          <h2 id="story-title" className="text-2xl font-bold tracking-tight">
            {texts.story.title}
          </h2>
          <p className="mt-1 text-pretty text-muted">
            {canShare ? texts.story.howToShare : texts.story.howToSave}
          </p>
          <div
            className="mt-4 flex flex-wrap gap-1.5"
            role="group"
            aria-label={texts.story.numbers}
          >
            {(["all", ...UNITS.map((u) => u.name)] as const).map((name) => (
              <button
                key={name}
                className="chip h-9 px-3 aria-pressed:border-accent aria-pressed:text-accent"
                aria-pressed={name === unit}
                onClick={() => setUnit(name)}
              >
                {name === "all" ? texts.story.all : <UnitName name={name} />}
              </button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {canShare && (
              <button className="button grow" onClick={share} disabled={!file}>
                {texts.share.share}
              </button>
            )}
            <button
              className={canShare ? "chip h-12 grow justify-center" : "button grow"}
              onClick={save}
              disabled={!file}
            >
              {texts.story.save}
            </button>
            <button
              className="chip h-12 grow justify-center"
              onClick={() => dialog.current?.close()}
            >
              {texts.story.close}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};

const StoryButton = ({ date, label, theme }: Props) => {
  const texts = useTexts();
  const [moment, setMoment] = useState<Date | null>(null);

  return (
    <>
      <button className="chip" onClick={() => setMoment(new Date())}>
        <Icon name="story" />
        {texts.story.button}
      </button>
      {moment && (
        <Snapshot
          date={date}
          label={label}
          theme={theme}
          moment={moment}
          onClose={() => setMoment(null)}
        />
      )}
    </>
  );
};

export default StoryButton;
