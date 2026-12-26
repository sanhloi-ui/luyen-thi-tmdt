import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource-variable/playpen-sans";
import "./kieu-dang.css";
import { App } from "./App";
import { BatLoi } from "./giao-dien/BatLoi";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BatLoi>
      <App />
    </BatLoi>
  </StrictMode>,
);
