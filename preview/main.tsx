import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Requires the library CSS build (pnpm build:css) to have run first.
import "../dist/base.css";
import "../dist/utilities.css";
import { App } from "./App";
import "./preview.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
