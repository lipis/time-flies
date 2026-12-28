import Birthdays from "@/components/Birthdays";
import Layout from "@/components/Layout";
import { useTexts } from "@/lib/useTexts";
import Head from "next/head";

const family = [
  { name: "Georgy", date: "1984-02-17", utc: "10:00" },
  { name: "Γιώργος", date: "1977-06-21", utc: "10:00" },
  { name: "Δημήτρης", date: "2016-12-14", utc: "13:00" },
  { name: "Ελπίδα", date: "2014-01-30", utc: "23:00" },
  { name: "Ναντέζντα", date: "1953-11-12", utc: "10:00" },
  { name: "Νένα", date: "1980-05-17", utc: "10:00" },
  { name: "Παναγιώτης", date: "1982-07-08", utc: "10:00" },
  { name: "Φετούλης", date: "1954-09-18", utc: "10:00" },
];

export default function Family() {
  const { birthdays } = useTexts();

  return (
    <Layout path="/family">
      <Head>
        <title>{`${birthdays.family} · Time Flies`}</title>
      </Head>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        {birthdays.family}
      </h1>
      <p className="mt-3 text-muted">{birthdays.howTo}.</p>
      <Birthdays people={family} />
    </Layout>
  );
}
