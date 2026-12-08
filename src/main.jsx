import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { BRAND } from "./data/sampleData.js";
document.title = `${BRAND.name} | ${BRAND.tagline}`;
import "./style.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
