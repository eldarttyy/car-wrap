import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Breadcrumbs } from "./breadcrumbs";

const meta: Meta<typeof Breadcrumbs> = {
  title: "UI/Breadcrumbs",
  component: Breadcrumbs,
  args: {
    items: [
      { label: "Home", href: "/" },
      { label: "Trucks", href: "/?category=truck#catalog" },
      { label: "Ford F-150 Precut Full Wrap Kit" },
    ],
  },
};
export default meta;

type Story = StoryObj<typeof Breadcrumbs>;
export const Default: Story = {};
