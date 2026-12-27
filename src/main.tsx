import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@fontsource-variable/jetbrains-mono";
import "./index.css";
import { App } from "./App.tsx";

// Demo entry, adapted from the Space main.tsx: the Space wraps the app in
// the SDK QueryClient on [data-generated-space-root]; the demo mounts on
// #root with its own QueryClient. The font import stays here (exactly
// one) so src/index.css can be the Space theme.css verbatim. No theme
// provider: the Space theme pins dark tokens on :root, so the demo does
// the same and there is no stored theme preference to collide with.
const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
