import { appName, locale } from "./settings";
import { ColorSchemeScript, mantineHtmlProps, MantineProvider } from "@mantine/core";
import type { Metadata } from "next";
import { theme } from "../theme";

import "@mantine/core/styles.css";
import "./globals.css";

export const metadata: Metadata = {
  title: appName,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={locale} {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme="auto" />
      </head>
      <body>
        <MantineProvider defaultColorScheme="auto" theme={theme}>
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}
