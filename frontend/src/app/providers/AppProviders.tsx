import type { ReactNode } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";

import theme from "../../theme";

interface AppProvidersProps {
  children: ReactNode;
}

export default function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
