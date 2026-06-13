import { t as translate, isRtl, locales, type Catalogue } from "./locale";
import { useAppStore } from "../store/appStore";

export { locales };
export function useT() {
  const locale = useAppStore((s) => s.locale);
  return {
    t: (k: keyof Catalogue, v?: Record<string, string | number>) => translate(locale, k, v),
    locale,
    rtl: isRtl(locale),
  };
}
