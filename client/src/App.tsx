import { lazy, Suspense } from "react";
import { Route, Router, Switch } from "wouter";
import { Toaster } from "sonner";
import ErrorBoundary from "./components/ErrorBoundary";
import { useTheme } from "./lib/theme";
import Landing from "./pages/Landing";
import NotFound from "./pages/NotFound";

// El escritorio (editor, Mermaid, cmdk) se descarga solo al entrar en /estudio.
const Studio = lazy(() => import("./pages/Studio"));

function Loading() {
  return (
    <div className="boot" role="status" aria-live="polite">
      <span className="boot-flame" />
      <p className="mono">Abriendo el scriptorium…</p>
    </div>
  );
}

export default function App() {
  const { theme } = useTheme();
  return (
    <ErrorBoundary>
      <Toaster
        position="bottom-center"
        theme={theme === "noche" ? "dark" : "light"}
        toastOptions={{ className: "toast" }}
        style={{ "--normal-bg": "var(--surface-2)", "--normal-text": "var(--text)", "--normal-border": "var(--line-strong)", fontFamily: "var(--font-ui)" } as React.CSSProperties}
      />
      <Suspense fallback={<Loading />}>
        <Router base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Switch>
          <Route path="/" component={Landing} />
          <Route path="/estudio" component={Studio} />
          <Route component={NotFound} />
        </Switch>
        </Router>
      </Suspense>
    </ErrorBoundary>
  );
}
