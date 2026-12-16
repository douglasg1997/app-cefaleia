import { createRoot } from "react-dom/client";
import { App } from "./App";
import { aplicarAnimacoes, aplicarTema, lerAnimacoes, lerTema } from "./theme";
import "./styles.css";
aplicarTema(lerTema());
aplicarAnimacoes(lerAnimacoes());
createRoot(document.getElementById("root")!).render(<App />);
