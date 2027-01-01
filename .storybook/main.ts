import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs"],
  framework: "@storybook/react-vite",
  core: {
    disableWhatsNewNotifications: true,
  },
  features: {
    menuOnboardingChecklist: false,
    sidebarOnboardingChecklist: false,
  },
  // The library's asset URLs are relative to dist/index.css; in Storybook they break lazy stylesheets.
  viteFinal: (config) => ({
    ...config,
    experimental: { ...config.experimental, renderBuiltUrl: undefined },
  }),
};
export default config;
