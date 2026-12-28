import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import "./index.css";
import App from "./App";

import { DonationProvider } from "./context/DonationContext";
import { RequestProvider } from "./context/RequestContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <DonationProvider>
      <RequestProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </RequestProvider>
    </DonationProvider>
  </StrictMode>
);