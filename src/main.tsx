import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/dm-sans/opsz.css";
import "@fontsource-variable/libre-franklin/index.css";
import "./styles/global.css";
import { App } from "./App";
import { AppStateProvider } from "./state/AppState";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AppStateProvider>
        <App />
      </AppStateProvider>
    </BrowserRouter>
  </StrictMode>,
);
