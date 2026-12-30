import { Moon, Sun } from "lucide-react";
import { useLanguage } from "../i18n";
import { useTheme } from "./ThemeProvider";
import SlidingToggle from "./ui/sliding-toggle";

export default function LightDarkToggle() {
  const { theme, toggleTheme } = useTheme();
  const { text } = useLanguage();

  return (
    <SlidingToggle
      name="appearance"
      label={text.appearance}
      value={theme}
      options={[
        { value: "dark", label: text.dark, content: <Moon className="size-4" /> },
        { value: "light", label: text.light, content: <Sun className="size-4" /> },
      ]}
      onChange={nextTheme => {
        if (nextTheme !== theme) toggleTheme();
      }}
    />
  );
}
