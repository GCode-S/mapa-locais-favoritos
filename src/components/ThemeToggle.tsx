import { useMapStore } from "../store/useMapStore";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const theme = useMapStore((s) => s.theme);
  const toggleTheme = useMapStore((s) => s.toggleTheme);

  return (
    <button
      onClick={toggleTheme}
      className="
        fixed top-6 right-6 z-50
        px-4 py-2 rounded-full
        bg-gradient-to-r from-blue-500 to-indigo-500
        text-white shadow-lg
        hover:scale-105 transition-all duration-300
      "
    >
      {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
