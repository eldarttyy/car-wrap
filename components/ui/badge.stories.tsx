import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Badge } from "./badge";

const meta: Meta<typeof Badge> = {
  title: "UI/Badge",
  component: Badge,
  args: { children: "Precut kit" },
};
export default meta;

type Story = StoryObj<typeof Badge>;
export const Default: Story = {};
