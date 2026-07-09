import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { NumberRoll } from "./number-roll";
import { Button } from "./button";

const meta: Meta<typeof NumberRoll> = {
  title: "UI/NumberRoll",
  component: NumberRoll,
};
export default meta;

type Story = StoryObj<typeof NumberRoll>;

export const Interactive: Story = {
  render: function Render() {
    const [value, setValue] = useState(12);
    return (
      <div className="flex items-center gap-4">
        <span className="text-3xl font-display">
          <NumberRoll value={value} />
        </span>
        <Button size="sm" onClick={() => setValue((v) => Math.max(0, v - 7))}>
          Filter -7
        </Button>
        <Button size="sm" onClick={() => setValue((v) => v + 13)}>
          Filter +13
        </Button>
      </div>
    );
  },
};
