import { timerPath } from "@/lib/timer";
import { GetServerSideProps } from "next";

export const getServerSideProps: GetServerSideProps = async () => {
  return {
    redirect: {
      destination: timerPath(new Date()),
      permanent: false,
    },
  };
};

export default function Now() {
  return null;
}
