import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { Drawer } from "./drawer";
import { Button } from "./button";

const meta: Meta<typeof Drawer> = {
  title: "UI/Drawer",
  component: Drawer,
};
export default meta;

type Story = StoryObj<typeof Drawer>;

/** Escape closes the drawer, focus is trapped inside, and focus returns to the trigger on close. */
export const CartExample: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open cart</Button>
        <Drawer open={open} onClose={() => setOpen(false)} title="Your cart">
          <div className="p-5 text-sm text-foreground-muted">Cart is empty.</div>
        </Drawer>
      </>
    );
  },
};
