import { createRoot } from "react-dom/client";
import { LoginPage } from "./LoginPage";

const root = document.querySelector("#root");
if (root) createRoot(root).render(<LoginPage remainingSeconds={0} />);
