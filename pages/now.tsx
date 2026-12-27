import { timerPath } from "@/lib/timer";
import { localizePath, toLocale } from "@/locales";
import { GetServerSideProps } from "next";

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  return {
    redirect: {
      destination: localizePath(timerPath(new Date()), toLocale(locale)),
      permanent: false,
    },
  };
};

export default function Now() {
  return null;
}
