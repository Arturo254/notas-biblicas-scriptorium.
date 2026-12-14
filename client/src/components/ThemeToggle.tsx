import { Moon, SunMedium } from "lucide-react";
import type { ThemeName } from "@/lib/theme";

export function ThemeToggle({ theme, onToggle, className = "" }: { theme: ThemeName; onToggle: () => void; className?: string }) {
  const night = theme === "noche";
  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={onToggle}
      aria-label={night ? "Cambiar a tema pergamino" : "Cambiar a tema noche"}
      title={night ? "Tema pergamino" : "Tema noche"}
    >
      {night ? <SunMedium size={17} /> : <Moon size={17} />}
    </button>
  );
}
