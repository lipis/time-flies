import { TEXTS, toLocale } from "@/locales";
import { useRouter } from "next/router";

export const useLocale = () => toLocale(useRouter().locale);

export const useTexts = () => TEXTS[useLocale()];
