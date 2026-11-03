
import { BrowserRouter } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import AppProviders from "./providers";
import AppRoutes from "./AppRoutes";

import "./App.scss";

export default function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <AppLayout>
          <AppRoutes />
        </AppLayout>
      </AppProviders>
    </BrowserRouter>
  );
}
