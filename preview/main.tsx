import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../dist/base.css";
import { App } from "./App";
import "./preview.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
