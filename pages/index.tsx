import Counter from "@/components/Counter";
import Icon from "@/components/Icon";
import Layout from "@/components/Layout";
import Milestones from "@/components/Milestones";
import Prompt from "@/components/Prompt";
import ShareButtons from "@/components/ShareButtons";
import StoryButton from "@/components/StoryButton";
import Suggestions from "@/components/Suggestions";
import ThemePicker from "@/components/ThemePicker";
import TimerForm, { Draft } from "@/components/TimerForm";
import Title from "@/components/Title";
import { Theme } from "@/lib/themes";
import {
  describeTimer,
  homePath,
  parseTimer,
  SITE_URL,
  timerPath,
} from "@/lib/timer";
import { useHydrated } from "@/lib/useHydrated";
import { useLocale } from "@/lib/useTexts";
import {
  formatISODate,
  formatLocalTime,
  formatMoment,
  formatUTCTime,
  localDate,
  utcDate,
} from "@/lib/utils";
import { LOCALES, localizePath, TEXTS } from "@/locales";
import { GetServerSideProps } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";

interface Props {
  timestamp: number;
  label: string;
  theme: Theme;
  // False on the bare home page, where nobody picked a date yet
  isSet: boolean;
  serverNow: number;
}

export const getServerSideProps: GetServerSideProps<Props> = async ({
  query,
}) => {
  const now = new Date();
  const { date, label, theme, isSet } = parseTimer(query, now);

  return {
    props: {
      timestamp: date.getTime(),
      label,
      theme,
      isSet,
      serverNow: now.getTime(),
    },
  };
};

const Home = ({ timestamp, label, isSet, serverNow, ...props }: Props) => {
  const router = useRouter();
  const locale = useLocale();
  const texts = TEXTS[locale];
  const date = useMemo(() => new Date(timestamp), [timestamp]);
  const [now, setNow] = useState(() => new Date(serverNow));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft>();
  const [theme, setTheme] = useState(props.theme);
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

  const title = label ? `${label} · Time Flies` : "Time Flies";
  const description = isSet
    ? texts.home.descriptionOf(describeTimer(date, now, texts))
    : texts.home.description;
  const pathIn = (theme: Theme) =>
    isSet ? timerPath(date, label, theme) : homePath(theme);
  const path = pathIn(theme);

  const pickTheme = (next: Theme) => {
    setTheme(next);
    // The link follows, without loading the page again
    router.replace(pathIn(next), undefined, { shallow: true, scroll: false });
  };

  // The image isn't a page, so its language is one more parameter
  const imageQuery = [path.slice(2), `lang=${locale}`].filter(Boolean);
  const image = `${SITE_URL}/api/og?${imageQuery.join("&")}`;
  // The server doesn't know the visitor's time zone
  const when = hydrated
    ? texts.addTime(
        texts.formatDateAfter(localDate(shownDate)),
        formatLocalTime(shownDate)
      )
    : texts.formatDateAfter(utcDate(shownDate));

  return (
    <Layout path={path} direction={direction} theme={theme}>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Time Flies" />
        <meta property="og:title" content={label || "Time Flies"} />
        <meta property="og:locale" content={texts.region} />
        {LOCALES.filter((other) => other !== locale).map((other) => (
          <meta
            key={other}
            property="og:locale:alternate"
            content={TEXTS[other].region}
          />
        ))}
        <meta property="og:description" content={description} />
        <meta
          property="og:url"
          content={SITE_URL + localizePath(path, locale)}
        />
        <meta property="og:image" content={image} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      {theme === "terminal" && (
        <Prompt
          command={
            isSet
              ? `time-flies --${direction} ${
                  hydrated
                    ? formatISODate(shownDate)
                    : shownDate.toISOString().slice(0, 10)
                }`
              : "time-flies --help"
          }
        />
      )}

      <Title className={isPreview ? "print:hidden" : ""}>
        {isSet
          ? shownLabel || texts.home.untitled
          : label || texts.home.title}
      </Title>

      {isSet ? (
        <>
          <p className="mt-4 text-lg sm:text-xl">
            <span className="font-semibold text-accent">
              {texts[direction]}
            </span>{" "}
            {when}
          </p>
          <p className="text-muted">
            {texts.addTime(
              texts.formatDate(utcDate(shownDate)),
              formatUTCTime(shownDate)
            )}{" "}
            UTC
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
              {editing ? texts.home.cancel : texts.home.edit}
            </button>
            <StoryButton date={shownDate} label={shownLabel} theme={theme} />
            <ShareButtons
              date={shownDate}
              label={shownLabel}
              theme={theme}
            />
          </div>
          {editing && (
            <TimerForm
              date={date}
              label={label}
              theme={theme}
              onChange={preview}
              onDone={() => setEditing(false)}
            />
          )}
          <ThemePicker theme={theme} onPick={pickTheme} />
        </>
      ) : (
        <>
          <p className="mt-4 max-w-xl text-lg text-pretty text-muted sm:text-xl print:hidden">
            {texts.home.intro}
          </p>
          <TimerForm theme={theme} onChange={preview} />
          <ThemePicker theme={theme} onPick={pickTheme} />
          {isPreview ? (
            <div className="mt-10 text-lg sm:text-xl">
              {shownLabel && (
                <h2 className="text-3xl font-bold tracking-tight text-balance break-words sm:text-4xl">
                  {shownLabel}
                </h2>
              )}
              <p className="mt-2">
                <span className="font-semibold text-accent">
                  {texts[direction]}
                </span>{" "}
                {when}
              </p>
            </div>
          ) : (
            <>
              <Suggestions now={now} theme={theme} />
              <p className="mt-12 text-lg">
                <span className="font-semibold text-accent">
                  {texts.since}
                </span>{" "}
                {texts.home.opened}
              </p>
            </>
          )}
        </>
      )}

      <Counter date={shownDate} now={now} />
      {/* On paper the numbers stand still, so say when they were right */}
      {hydrated && (isSet || isPreview) && (
        <p className="mt-6 hidden text-muted print:block">
          {texts.home.countedOn(formatMoment(now, texts))}
          <br />
          {texts.home.stillCounting} {SITE_URL.replace("https://", "")}
          {localizePath(timerPath(shownDate), locale)}
        </p>
      )}
      {isSet && (
        <Milestones
          date={shownDate}
          label={shownLabel}
          now={now}
          theme={theme}
        />
      )}
      {theme === "terminal" && (
        <div className="mt-10">
          <Prompt />
        </div>
      )}
    </Layout>
  );
};

// Every timer starts clean, without the open form or the draft of the last one
export default function Page(props: Props) {
  return <Home key={`${props.timestamp}-${props.label}-${props.theme}`} {...props} />;
}
