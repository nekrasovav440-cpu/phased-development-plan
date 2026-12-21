import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../styles.css";
import { offlineRouter } from "./router";

// Точка входа автономных HTML-файлов (версии инструктора и методолога).
const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <RouterProvider router={offlineRouter} />
    </StrictMode>,
  );
}
