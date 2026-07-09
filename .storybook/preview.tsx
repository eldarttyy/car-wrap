import type { Preview, Decorator } from "@storybook/nextjs-vite";
import React, { useEffect } from "react";
import "../app/globals.css";
import { LanguageProvider } from "../lib/i18n/language-context";

const WithTheme: Decorator = (Story, context) => {
  const theme = (context.globals.theme as string) ?? "dark";
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  return (
    <div className="bg-background text-foreground p-6" style={{ colorScheme: theme }}>
      <Story />
    </div>
  );
};

const WithLanguage: Decorator = (Story) => (
  <LanguageProvider>
    <Story />
  </LanguageProvider>
);

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: "todo",
    },
  },
  globalTypes: {
    theme: {
      description: "Color scheme",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: ["light", "dark"],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "dark",
  },
  decorators: [WithTheme, WithLanguage],
};

export default preview;
