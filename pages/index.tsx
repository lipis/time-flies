import Counter from "@/components/Counter";
import Icon from "@/components/Icon";
import Layout from "@/components/Layout";
import Milestones from "@/components/Milestones";
import ShareButtons from "@/components/ShareButtons";
import StoryButton from "@/components/StoryButton";
import TimerForm from "@/components/TimerForm";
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
import Link from "next/link";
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

export default function Home({ timestamp, label, isSet, serverNow }: Props) {
  const date = useMemo(() => new Date(timestamp), [timestamp]);
  const [now, setNow] = useState(() => new Date(serverNow));
  const [editing, setEditing] = useState(false);
  const hydrated = useHydrated();

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const interval = setInterval(() => setNow(new Date()), calm ? 1000 : 37);
    return () => clearInterval(interval);
  }, []);

  const direction = date > now ? "until" : "since";
  const directionLabel = direction === "until" ? "Until" : "Since";

  const title = label ? `${label} · Time Flies` : "Time Flies";
  const description = isSet
    ? `${describeTimer(date, now)}, counted in seconds, minutes, hours, days, weeks, months and years.`
    : "Pick any date and see how much time has passed, or how much is left.";
  const path = isSet ? timerPath(date, label) : "/";
  const image = `${SITE_URL}/api/og${path.slice(1)}`;
  const nextYear = new Date(serverNow).getUTCFullYear() + 1;
  const newYear = hydrated
    ? new Date(nextYear, 0, 1)
    : new Date(Date.UTC(nextYear, 0, 1));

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

      <h1 className="text-5xl leading-[1.05] font-bold tracking-tight text-balance break-words sm:text-7xl">
        {label || (isSet ? "Time flies" : "Time flies. Watch it go.")}
      </h1>

      {isSet ? (
        <>
          <p className="mt-4 text-lg sm:text-xl">
            <span className="font-semibold text-accent">{directionLabel}</span>{" "}
            {/* The server doesn't know the visitor's time zone */}
            {hydrated
              ? `${formatLocalDate(date)} at ${formatLocalTime(date)}`
              : formatUTCDate(date)}
          </p>
          <p className="text-muted">
            {formatUTCDate(date)} at {formatUTCTime(date)} UTC
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              className="chip"
              onClick={() => setEditing(!editing)}
              aria-expanded={editing}
            >
              <Icon name={editing ? "close" : "edit"} />
              {editing ? "Cancel" : "Edit"}
            </button>
            <StoryButton date={date} label={label} />
            <ShareButtons date={date} label={label} />
          </div>
          {editing && (
            <TimerForm
              key={`${timestamp}-${label}`}
              date={date}
              label={label}
              onDone={() => setEditing(false)}
            />
          )}
        </>
      ) : (
        <>
          <p className="mt-4 max-w-xl text-lg text-pretty text-muted sm:text-xl">
            Pick any date and see how much time has passed, or how much is left.
            Then share the link.
          </p>
          <TimerForm />
          <p className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-muted">Or try</span>
            <Link
              className="chip"
              href={timerPath(newYear, `New Year ${nextYear}`)}
            >
              New Year {nextYear}
            </Link>
            <Link
              className="chip"
              href="/?d=1969-07-20&utc=20:17&l=Moon landing"
            >
              Moon landing
            </Link>
            <Link
              className="chip"
              href="/?d=2021-02-18&utc=20:55&l=Perseverance on Mars"
            >
              Perseverance on Mars
            </Link>
            <Link className="chip" href="/now" prefetch={false}>
              Right now
            </Link>
          </p>
          <p className="mt-14 text-lg">
            <span className="font-semibold text-accent">Since</span> you opened
            this page
          </p>
        </>
      )}

      <Counter date={date} now={now} />
      {isSet && <Milestones date={date} label={label} now={now} />}
    </Layout>
  );
}
