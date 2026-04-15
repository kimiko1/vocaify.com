"use client";

import { SessionProvider } from "next-auth/react";
import { createContext, useContext, useState } from "react";

const ThemeContext = createContext({
  theme: "light",
  setTheme: (_: string) => {},
});

export function useThemeContext() {
  return useContext(ThemeContext);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState("light");
  return (
    <SessionProvider>
      <ThemeContext.Provider value={{ theme, setTheme }}>
        {children}
      </ThemeContext.Provider>
    </SessionProvider>
  );
}
