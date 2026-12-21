import { useEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import Squad from "./pages/Squad";
import { ExampleIndex, ExamplePage } from "./pages/Examples";
import Nav, { Foot } from "./components/Nav";
import { GooDefs } from "./components/Liquid";
import DesignTray from "./components/DesignTray";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) { document.getElementById(hash.slice(1))?.scrollIntoView(); return; }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
      <GooDefs />
      <a className="skip" href="#main">Skip to content</a>
      <ScrollToTop />
      <Nav />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/examples" element={<ExampleIndex />} />
          <Route path="/examples/:slug" element={<ExamplePage />} />
          <Route path="/about" element={<About />} />
          <Route path="/squad" element={<Squad />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Foot />
      <DesignTray />
    </>
  );
}
