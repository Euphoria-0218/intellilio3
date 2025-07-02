import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { ClientOnly } from "../client-only";

type ThemeButtonProps = {
    className?: string;
    iconClassName?: string;
};

function ThemeToggle({
  className = "",
  iconClassName = "h-5 w-5",
}: ThemeButtonProps) {
  const { theme, setTheme } = useTheme();

  return (
    <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className={`
            relative 
            p-2 
            rounded-full 
            aspect-square 
            hover:bg-gray-200 
            dark:hover:bg-gray-700
            flex items-center justify-center
            ${className}
        `}
        aria-label={`Toggle ${theme === "dark" ? "light" : "dark"} mode`}
    >
    {theme === "dark" ? (
        <Sun className={iconClassName} />
    ) : (
        <Moon className={iconClassName} />
    )}
    </button>
  );
}

export function ThemeButton(props: ThemeButtonProps) {
  const fallback = (
    <button
      className={`
        relative 
        p-2 
        rounded-full 
        aspect-square 
        hover:bg-gray-200 
        dark:hover:bg-gray-700
        flex items-center justify-center
        ${props.className}
      `}
      disabled
      aria-label="Loading theme"
    >
      <Moon className={props.iconClassName || "h-5 w-5"} />
    </button>
  );

  return (
    <ClientOnly fallback={fallback}>
      <ThemeToggle {...props} />
    </ClientOnly>
  );
}