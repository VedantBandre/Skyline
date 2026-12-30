import { useLanguage, type Language } from "../i18n";
import SlidingToggle from "./ui/sliding-toggle";

type Props = {
  onChange: (language: Language) => void;
};

export default function LanguageToggle({ onChange }: Props) {
  const { language, text } = useLanguage();

  return (
    <SlidingToggle
      name="language"
      label={text.language}
      value={language}
      options={[
        { value: "de", label: "Deutsch", lang: "de", content: "DE" },
        { value: "en", label: "English", lang: "en", content: "EN" },
      ]}
      onChange={onChange}
    />
  );
}
