import { usePreferences } from "@/context/PreferencesContext";
import { Moon, Sun, Type, Globe, Trophy } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'pt', name: 'Português' },
  { code: 'fr', name: 'Français' },
  { code: 'ar', name: 'العربية' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'te', name: 'తెలుగు' },
  { code: 'zh', name: '中文' }
] as const;

export function HeaderBar() {
  const { highContrast, setHighContrast, textSize, setTextSize, language, setLanguage } = usePreferences();

  const cycleTextSize = () => {
    const sizes: ('base' | 'large' | 'xl')[] = ['base', 'large', 'xl'];
    const currentIndex = sizes.indexOf(textSize);
    setTextSize(sizes[(currentIndex + 1) % sizes.length]);
  };

  return (
    <header className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 bg-card border-b border-border shadow-lg z-10 sticky top-0">
      <div className="flex items-center gap-4 mb-4 sm:mb-0">
        <div className="bg-primary/20 p-2 rounded-lg border border-primary/50 shadow-[0_0_15px_rgba(0,200,83,0.3)]">
          <Trophy className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-display tracking-wide text-foreground uppercase">
            FanPulse AI
          </h1>
          <p className="text-xs font-semibold text-primary uppercase tracking-wider">
            FIFA World Cup 2026™ Concierge
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-muted/50 rounded-md p-1 border border-border">
          <Globe className="w-4 h-4 text-muted-foreground ml-2" />
          <Select value={language} onValueChange={(val: any) => setLanguage(val)}>
            <SelectTrigger className="w-[120px] h-8 border-0 bg-transparent focus:ring-0 shadow-none text-sm font-medium">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {LANGUAGES.map((l) => (
                <SelectItem key={l.code} value={l.code} className="cursor-pointer hover:bg-muted focus:bg-muted">
                  {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-1 bg-muted/50 rounded-md p-1 border border-border">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hover:bg-muted text-muted-foreground hover:text-foreground"
            onClick={cycleTextSize}
            title="Toggle Text Size"
            aria-label="Toggle Text Size"
          >
            <Type className="w-4 h-4" />
            <span className="sr-only">Toggle Text Size</span>
            {textSize === 'large' && <span className="absolute bottom-1 right-1 text-[8px] font-bold">+</span>}
            {textSize === 'xl' && <span className="absolute bottom-1 right-1 text-[8px] font-bold">++</span>}
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hover:bg-muted text-muted-foreground hover:text-foreground"
            onClick={() => setHighContrast(!highContrast)}
            title="Toggle High Contrast"
            aria-label="Toggle High Contrast"
          >
            {highContrast ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span className="sr-only">Toggle High Contrast</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
