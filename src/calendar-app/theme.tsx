import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import TestEnvBanner from "./components/TestEnvBanner";

/** The theme actually painted on screen. */
export type Theme = "light" | "dark";
/** What the user picked. "system" follows the operating system (DESIGN.md §7). */
export type ThemeChoice = Theme | "system";

const THEME_KEY = "editorial-calendar:theme:v1";

/** Reads the saved choice. Older builds stored only "light"/"dark"; both parse. */
function savedChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") return saved;
  } catch {
    /* storage unavailable */
  }
  return "system";
}

/** What the operating system asks for, when the choice is "system". */
function systemTheme(): Theme {
  try {
    if (window.matchMedia?.("(prefers-color-scheme: light)").matches) return "light";
  } catch {
    /* matchMedia unavailable */
  }
  return "dark";
}

function resolve(choice: ThemeChoice): Theme {
  return choice === "system" ? systemTheme() : choice;
}

interface ThemeContextValue {
  /** The theme on screen right now. */
  theme: Theme;
  /** What the user picked: Claro, Escuro or Sistema. */
  choice: ThemeChoice;
  setChoice: (c: ThemeChoice) => void;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Scopes the calendar app's theming to the `body` element.
 *
 * Why `body` and not a wrapper div: dialogs, dropdowns and toasts render in
 * portals attached to `<body>`, so they only inherit the CSS variables if the
 * variables live on `body` itself. The `calendar-route` class also keeps the
 * landing page (which is permanently dark and hides the cursor) untouched.
 *
 * The inline script in index.html already wrote `data-theme` before this ran,
 * so the first paint matches the saved choice instead of flashing.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [choice, setChoiceState] = useState<ThemeChoice>(() => savedChoice());
  const [theme, setThemeState] = useState<Theme>(() => resolve(savedChoice()));

  // Mark the route and apply the theme before paint, to avoid a flash.
  useLayoutEffect(() => {
    document.body.classList.add("calendar-route");
    return () => {
      document.body.classList.remove("calendar-route");
      document.body.removeAttribute("data-theme");
    };
  }, []);

  useLayoutEffect(() => {
    document.body.setAttribute("data-theme", theme);
  }, [theme]);

  const setChoice = useCallback((c: ThemeChoice) => {
    setChoiceState(c);
    setThemeState(resolve(c));
    try {
      localStorage.setItem(THEME_KEY, c);
    } catch {
      /* ignore */
    }
  }, []);

  const setTheme = useCallback((t: Theme) => setChoice(t), [setChoice]);

  const toggleTheme = useCallback(
    () => setChoice(theme === "dark" ? "light" : "dark"),
    [theme, setChoice],
  );

  // Follow the operating system while the choice is "Sistema".
  useEffect(() => {
    if (choice !== "system") return;
    const mq = window.matchMedia?.("(prefers-color-scheme: light)");
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setThemeState(e.matches ? "light" : "dark");
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, [choice]);

  return (
    <ThemeContext.Provider value={{ theme, choice, setChoice, setTheme, toggleTheme }}>
      {children}
      <TestEnvBanner />
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme deve ser usado dentro de <ThemeProvider>.");
  return ctx;
}

const OPCOES: { valor: ThemeChoice; rotulo: string; icone: typeof Sun }[] = [
  { valor: "light", rotulo: "Claro", icone: Sun },
  { valor: "dark", rotulo: "Escuro", icone: Moon },
  { valor: "system", rotulo: "Sistema", icone: Monitor },
];

/**
 * Theme picker with the three options DESIGN.md §7 asks for.
 *
 * Stays an icon-sized button so the places that already render it — the
 * sidebar footer, the login header, the client view — keep their layout.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, choice, setChoice } = useTheme();
  const Icone = choice === "system" ? Monitor : theme === "dark" ? Moon : Sun;
  const atual = OPCOES.find((o) => o.valor === choice)?.rotulo ?? "Sistema";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Tema: ${atual}. Escolher claro, escuro ou do sistema`}
          title={`Tema: ${atual}`}
          className={cn("h-9 w-9 text-muted-foreground hover:text-foreground", className)}
        >
          <Icone className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[160px]">
        <DropdownMenuRadioGroup
          value={choice}
          onValueChange={(v) => setChoice(v as ThemeChoice)}
        >
          {OPCOES.map(({ valor, rotulo, icone: Op }) => (
            <DropdownMenuRadioItem key={valor} value={valor} className="gap-2">
              <Op className="h-4 w-4" />
              {rotulo}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
