import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { DemoRouter } from "./navigation/DemoRouter";
import { App } from "./App";
import "../styles.css";
import "./styles/styles.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Demo root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <DemoRouter><App /></DemoRouter>
  </StrictMode>
);
