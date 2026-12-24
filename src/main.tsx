import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";
import "./ui.css";

// Safari draws a page with no styles at all while any stylesheet is still loading, then fades everything from there, so wait for them.
const late = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].filter((l) => !l.sheet);
const styled = Promise.all(late.map((l) => new Promise((done) => { l.onload = l.onerror = done; })));

Promise.race([styled, new Promise((done) => setTimeout(done, 3000))]).then(() => ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter useTransitions={false}>{/* in a transition, Back scrolls the old page for a frame before the new one shows */}
      <App />
    </BrowserRouter>
  </React.StrictMode>
));
