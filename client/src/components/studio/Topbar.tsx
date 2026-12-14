import { BookMarked, ChevronRight, Cloud, CloudOff, HardDrive, ListTree, LogIn, Maximize2, Menu, Minimize2, PanelRightClose, PanelRightOpen, RefreshCw, Search } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { ThemeName } from "@/lib/theme";

type Props = {
  book: string;
  saveState: "saved" | "saving";
  cloud: { enabled: boolean; loading: boolean; authenticated: boolean; state: "local" | "syncing" | "synced" | "error" };
  focusMode: boolean;
  railCollapsed: boolean;
  theme: ThemeName;
  onMenu: () => void;
  onPalette: () => void;
  onFocus: () => void;
  onToggleTheme: () => void;
  onToggleRail: () => void;
  onOpenRail: () => void;
  onSync: () => void;
  onLogin: () => void;
};

export function Topbar(props: Props) {
  const { cloud } = props;
  return (
    <header className="topbar">
      <button type="button" className="icon-btn only-compact" aria-label="Abrir biblioteca" onClick={props.onMenu}>
        <Menu size={20} />
      </button>
      <div className="crumbs mono">
        <BookMarked size={14} />
        <span>{props.book || "Sin libro"}</span>
        <ChevronRight size={13} />
        <span className="hide-phone">Estudio</span>
      </div>

      <button type="button" className="search-trigger" onClick={props.onPalette} aria-label="Buscar estudios y acciones">
        <Search size={15} />
        <span>Buscar estudios, etiquetas o pasajes…</span>
        <kbd>⌘ K</kbd>
      </button>

      <div className="topbar-actions">
        <span className={`save-status mono ${props.saveState}`} role="status">
          <i /> <span className="hide-phone">{props.saveState === "saving" ? "Guardando…" : "Guardado"}</span>
        </span>

        {cloud.enabled ? (
          cloud.loading ? (
            <span className="sync-chip is-loading"><RefreshCw size={14} /> <span>Preparando…</span></span>
          ) : cloud.authenticated ? (
            <button type="button" className={`sync-chip ${cloud.state}`} onClick={props.onSync} title="Sincronizar mis notas entre dispositivos">
              {cloud.state === "syncing" ? <RefreshCw size={14} /> : cloud.state === "error" ? <CloudOff size={14} /> : <Cloud size={14} />}
              <span>{cloud.state === "syncing" ? "Sincronizando" : cloud.state === "error" ? "Reintentar" : "En la nube"}</span>
            </button>
          ) : (
            <button type="button" className="sync-chip" onClick={props.onLogin} title="Iniciar sesión para sincronizar">
              <LogIn size={14} /> <span>Sincronizar</span>
            </button>
          )
        ) : (
          <span className="sync-chip is-static" title="Tus notas se guardan en este navegador">
            <HardDrive size={14} /> <span>En este dispositivo</span>
          </span>
        )}

        <button type="button" className={`icon-btn ${props.focusMode ? "is-active" : ""}`} aria-pressed={props.focusMode} aria-label={props.focusMode ? "Salir del modo de concentración" : "Entrar en modo de concentración"} title="Modo de concentración (⌘⇧M)" onClick={props.onFocus}>
          {props.focusMode ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        </button>
        <ThemeToggle theme={props.theme} onToggle={props.onToggleTheme} />
        <button type="button" className="icon-btn only-wide" aria-label={props.railCollapsed ? "Mostrar margen de estudio" : "Ocultar margen de estudio"} onClick={props.onToggleRail}>
          {props.railCollapsed ? <PanelRightOpen size={18} /> : <PanelRightClose size={18} />}
        </button>
        <button type="button" className="icon-btn only-compact-rail" aria-label="Abrir margen de estudio" onClick={props.onOpenRail}>
          <ListTree size={18} />
        </button>
      </div>
    </header>
  );
}
