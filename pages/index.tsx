import Counter from "@/components/Counter";
import Icon from "@/components/Icon";
import Layout from "@/components/Layout";
import Milestones from "@/components/Milestones";
import ShareButtons from "@/components/ShareButtons";
import StoryButton from "@/components/StoryButton";
import Suggestions from "@/components/Suggestions";
import TimerForm, { Draft } from "@/components/TimerForm";
import { describeTimer, parseTimer, SITE_URL, timerPath } from "@/lib/timer";
import { useHydrated } from "@/lib/useHydrated";
import {
  formatLocalDate,
  formatLocalTime,
  formatUTCDate,
  formatUTCTime,
} from "@/lib/utils";
import { GetServerSideProps } from "next";
import Head from "next/head";
import { useEffect, useMemo, useState } from "react";

interface Props {
  timestamp: number;
  label: string;
  // False on the bare home page, where nobody picked a date yet
  isSet: boolean;
  serverNow: number;
}

export const getServerSideProps: GetServerSideProps<Props> = async ({
  query,
}) => {
  const now = new Date();
  const { date, label, isSet } = parseTimer(query, now);

  return {
    props: {
      timestamp: date.getTime(),
      label,
      isSet,
      serverNow: now.getTime(),
    },
  };
};

const Home = ({ timestamp, label, isSet, serverNow }: Props) => {
  const date = useMemo(() => new Date(timestamp), [timestamp]);
  const [now, setNow] = useState(() => new Date(serverNow));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft>();
  const hydrated = useHydrated();

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const interval = setInterval(() => setNow(new Date()), calm ? 1000 : 37);
    return () => clearInterval(interval);
  }, []);

  // While the form is open, the page already shows what's in it
  const shownDate = draft?.date ?? date;
  const shownLabel = draft?.label ?? label;
  const isPreview = !isSet && draft?.date !== undefined;

  // Halfway through a change, the last whole date stays
  const preview = (next: Draft) =>
    setDraft({ date: next.date ?? draft?.date, label: next.label });

  const direction = shownDate > now ? "until" : "since";
  const directionLabel = direction === "until" ? "Until" : "Since";

  const title = label ? `${label} · Time Flies` : "Time Flies";
  const description = isSet
    ? `${describeTimer(date, now)}, counted in seconds, minutes, hours, days, weeks, months and years.`
    : "Pick any date and see how much time has passed, or how much is left.";
  const path = isSet ? timerPath(date, label) : "/";
  const image = `${SITE_URL}/api/og${path.slice(1)}`;
  // The server doesn't know the visitor's time zone
  const when = hydrated
    ? `${formatLocalDate(shownDate)} at ${formatLocalTime(shownDate)}`
    : formatUTCDate(shownDate);

  return (
    <Layout direction={direction}>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Time Flies" />
        <meta property="og:title" content={label || "Time Flies"} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={`${SITE_URL}${path}`} />
        <meta property="og:image" content={image} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <h1
        className={`text-5xl leading-[1.05] font-bold tracking-tight text-balance break-words sm:text-7xl ${
          isPreview ? "print:hidden" : ""
        }`}
      >
        {isSet
          ? shownLabel || "Time flies"
          : label || "Time flies. Watch it go."}
      </h1>

      {isSet ? (
        <>
          <p className="mt-4 text-lg sm:text-xl">
            <span className="font-semibold text-accent">{directionLabel}</span>{" "}
            {when}
          </p>
          <p className="text-muted">
            {formatUTCDate(shownDate)} at {formatUTCTime(shownDate)} UTC
          </p>
          <div className="mt-6 flex flex-wrap gap-2 print:hidden">
            <button
              className="chip"
              onClick={() => {
                setEditing(!editing);
                setDraft(undefined);
              }}
              aria-expanded={editing}
            >
              <Icon name={editing ? "close" : "edit"} />
              {editing ? "Cancel" : "Edit"}
            </button>
            <StoryButton date={shownDate} label={shownLabel} />
            <ShareButtons date={shownDate} label={shownLabel} />
          </div>
          {editing && (
            <TimerForm
              date={date}
              label={label}
              onChange={preview}
              onDone={() => setEditing(false)}
            />
          )}
        </>
      ) : (
        <>
          <p className="mt-4 max-w-xl text-lg text-pretty text-muted sm:text-xl print:hidden">
            Pick any date and see how much time has passed, or how much is left.
            Then share the link.
          </p>
          <TimerForm onChange={preview} />
          {isPreview ? (
            <div className="mt-10 text-lg sm:text-xl">
              {shownLabel && (
                <h2 className="text-3xl font-bold tracking-tight text-balance break-words sm:text-4xl">
                  {shownLabel}
                </h2>
              )}
              <p className="mt-2">
                <span className="font-semibold text-accent">
                  {directionLabel}
                </span>{" "}
                {when}
              </p>
            </div>
          ) : (
            <>
              <Suggestions now={now} />
              <p className="mt-12 text-lg">
                <span className="font-semibold text-accent">Since</span> you
                opened this page
              </p>
            </>
          )}
        </>
      )}

      <Counter date={shownDate} now={now} />
      {/* On paper the numbers stand still, so say when they were right */}
      {hydrated && (isSet || isPreview) && (
        <p className="mt-6 hidden text-muted print:block">
          Counted on {formatLocalDate(now)} at {formatLocalTime(now)}
          <br />
          Still counting at {SITE_URL.replace("https://", "")}
          {timerPath(shownDate)}
        </p>
      )}
      {isSet && <Milestones date={shownDate} label={shownLabel} now={now} />}
    </Layout>
  );
};

// Every timer starts clean, without the open form or the draft of the last one
export default function Page(props: Props) {
  return <Home key={`${props.timestamp}-${props.label}`} {...props} />;
}
