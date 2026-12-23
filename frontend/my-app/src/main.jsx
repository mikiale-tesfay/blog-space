import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./styles.css";
import App from "./App.jsx";
import { ThemeProvider } from "./context/ThemeContext";
// import { Provider } from "react-redux";
// import { store } from "@/features/store.js";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      {/* <Provider store={store}> */}
      <App />
      {/* </Provider> */}
    </ThemeProvider>
  </StrictMode>,
);
