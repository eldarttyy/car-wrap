import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "./button";

const meta: Meta<typeof Button> = {
  title: "UI/Button",
  component: Button,
  args: { children: "Shop wraps" },
  argTypes: {
    variant: { control: "select", options: ["primary", "secondary", "ghost", "outline"] },
    size: { control: "select", options: ["sm", "md", "lg"] },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Primary: Story = { args: { variant: "primary" } };
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Outline: Story = { args: { variant: "outline" } };
export const Magnetic: Story = {
  args: { variant: "primary", magnetic: true, children: "Hover me (desktop)" },
};

/** Tab to this button and confirm the focus ring is clearly visible. */
export const KeyboardFocus: Story = {
  args: { variant: "primary", children: "Tab to focus me" },
  play: async ({ canvasElement }) => {
    const button = canvasElement.querySelector("button");
    button?.focus();
  },
};
