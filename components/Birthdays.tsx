import { formatShortDate } from "@/lib/utils";
import Link from "next/link";
import { Fragment } from "react";

interface Props {
  people: {
    name: string;
    date: string;
    utc: string;
  }[];
}

const Birthdays = ({ people }: Props) => {
  return (
    <div className="grid grid-cols-3 gap-x-6 mt-4 max-w-lg m-auto text-nowrap">
      <div className="text-end text-gray-500 mb-2">Name</div>
      <div className="text-center text-gray-500">Date</div>
      <div className="text-gray-500">UTC</div>
      {[...people]
        .sort((a, b) => (new Date(`${a.date}T${a.utc}Z`).getTime() - new Date(`${b.date}T${b.utc}Z`).getTime()))
        .map((d) => (
          <Fragment key={`${d.name}-${d.date}-${d.utc}`}>
            <Link
              className="text-end text-blue-500"
              href={`/?d=${d.date}&utc=${d.utc}&l=${encodeURIComponent(d.name)}`}
            >
              {d.name}
            </Link>

            <div className="text-center">
              {formatShortDate(new Date(d.date))}
            </div>
            <div>{d.utc}</div>
          </Fragment>
        ))}
    </div>
  );
};

export default Birthdays;
