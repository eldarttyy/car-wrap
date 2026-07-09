import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { FilterPills } from "./filter-pills";

const meta: Meta<typeof FilterPills> = {
  title: "UI/FilterPills",
  component: FilterPills,
};
export default meta;

type Story = StoryObj<typeof FilterPills>;

const options = [
  { value: "all", label: "Show all", count: 22 },
  { value: "car", label: "Cars", count: 7 },
  { value: "truck", label: "Trucks", count: 5 },
  { value: "suv-van", label: "SUVs & Vans", count: 5 },
  { value: "accents", label: "Accents", count: 3 },
];

export const Interactive: Story = {
  render: function Render() {
    const [value, setValue] = useState("all");
    return <FilterPills options={options} value={value} onChange={setValue} layoutId="story-pills" />;
  },
};
