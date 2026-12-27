import { useTexts } from "@/lib/useTexts";
import type { Unit } from "@/locales";

// On a phone it's the short name, for the languages that need one
const UnitName = ({ name }: { name: Unit }) => {
  const { many, short } = useTexts().units[name];
  if (!short) return many;

  return (
    <>
      <span className="sm:hidden">{short}</span>
      <span className="hidden sm:inline">{many}</span>
    </>
  );
};

export default UnitName;
