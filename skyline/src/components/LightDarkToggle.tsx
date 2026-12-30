import { Moon, Sun } from "lucide-react";
import { useLanguage } from "../i18n";
import SlidingToggle from "./ui/sliding-toggle";

export type Theme = "dark" | "light";

type Props = {
  theme: Theme;
  onChange: (theme: Theme) => void;
};

export default function LightDarkToggle({ theme, onChange }: Props) {
  const { text } = useLanguage();
  return (
    <SlidingToggle
      name="appearance"
      label={text.appearance}
      value={theme}
      options={[
        { value: "dark", label: text.dark, content: <Moon size={18} /> },
        { value: "light", label: text.light, content: <Sun size={18} /> },
      ]}
      onChange={onChange}
    />
  );
}
