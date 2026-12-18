import React from "react";
import ReactDOM from "react-dom/client";
import "./styles/tokens.css";
import "./styles/base.css";
import App from "./App.jsx";

const isEmbed = new URLSearchParams(window.location.search).get("embed") === "1";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App embed={isEmbed} />
  </React.StrictMode>
);
