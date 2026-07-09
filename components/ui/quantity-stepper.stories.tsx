import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { QuantityStepper } from "./quantity-stepper";

const meta: Meta<typeof QuantityStepper> = {
  title: "UI/QuantityStepper",
  component: QuantityStepper,
};
export default meta;

type Story = StoryObj<typeof QuantityStepper>;

export const Small: Story = {
  render: function Render() {
    const [value, setValue] = useState(1);
    return <QuantityStepper value={value} onChange={setValue} label="Quantity" size="sm" />;
  },
};

export const Medium: Story = {
  render: function Render() {
    const [value, setValue] = useState(1);
    return <QuantityStepper value={value} onChange={setValue} label="Quantity" size="md" />;
  },
};
