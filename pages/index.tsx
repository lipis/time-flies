import Counter from "@/components/Counter";
import Layout from "@/components/Layout";
import ShareButtons from "@/components/ShareButtons";
import { GetServerSideProps } from "next";
import { Noto_Sans } from "next/font/google";
import { useEffect, useState } from "react";

const noto = Noto_Sans({ weight: "400", subsets: ["latin"] });

interface Props {
  date: Date;
  label: string;
}

// Repeated params (e.g. ?utc=10:00&utc=11:00) arrive as arrays
const first = (value?: string | string[]) =>
  Array.isArray(value) ? value[0] : value;

export const getServerSideProps: GetServerSideProps<Props> = async (
  context
) => {
  const d = first(context.query.d);
  const utc = first(context.query.utc);
  const l = first(context.query.l);
  let date = new Date();

  if (d) {
    const timestamp = Date.parse(d);
    if (isNaN(timestamp) == false) {
      date = new Date(timestamp);
    }
  }

  if (utc) {
    const [hours, minutes] = utc.split(":").map((n) => parseInt(n, 10));
    if (!isNaN(hours) && !isNaN(minutes)) {
      if (hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60) {
        date.setUTCHours(hours, minutes, 0, 0);
      }
    }
  }

  return {
    props: {
      date,
      label: l as string,
    },
  };
};

export default function Home({ date, label }: Props) {
  const [time, setTime] = useState(date);
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 37);

    return () => clearInterval(interval);
  }, []);

  return (
    <Layout>
      <header className="pt-4">
        <h1 className="text-center text-3xl">{label || "Time Flies"}</h1>
        <ShareButtons date={date} label={label} />
      </header>
      <Counter date={date} now={time} />
    </Layout>
  );
}
