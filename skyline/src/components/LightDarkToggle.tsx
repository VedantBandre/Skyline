import Sun from "/src/assets/sun.svg?react";
import Moon from "/src/assets/moon.svg?react";
import { useTheme } from "./ThemeProvider";

export default function LightDarkToggle() {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === "dark";
    const Icon = isDark ? Sun : Moon;

    return (
        <button
            type="button"
            role="switch"
            aria-label="Dunkles Farbschema"
            aria-checked={isDark}
            title={isDark ? "Helles Farbschema aktivieren" : "Dunkles Farbschema aktivieren"}
            className="dashboard-control inline-flex w-10.5 cursor-pointer items-center justify-center"
            onClick={toggleTheme}
        >
            <Icon aria-hidden="true" className="size-4.5 dark:invert" />
        </button>
    );
}
