import { createRoot } from "react-dom/client";
import { App } from "./App";
import { aplicarTema, lerTema } from "./theme";
import "./styles.css";
aplicarTema(lerTema());
createRoot(document.getElementById("root")!).render(<App />);
