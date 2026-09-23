import { formatLocalDate, formatLocalTime } from "@/lib/utils";
import { useEffect, useState } from "react";

interface Props {
  date: Date;
}

const LocalTime = ({ date }: Props) => {
  // The server doesn't know the visitor's time zone, so render on the client
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <h2 className="text-2xl">
      {mounted
        ? `${formatLocalDate(date)} @ ${formatLocalTime(date)}`
        : "\u00a0"}
    </h2>
  );
};

export default LocalTime;
