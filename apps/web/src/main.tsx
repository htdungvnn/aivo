import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import WebEntry from "./WebEntry";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <WebEntry />
  </StrictMode>,
);
