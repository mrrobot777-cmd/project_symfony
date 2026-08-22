import React from "react";
import { createRoot } from "react-dom/client";
import App from "./StudentManagement";

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("student-management-root");
  if (container) {
    const root = createRoot(container);
    root.render(<App />);
  }
});
