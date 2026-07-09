import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { Swatch } from "./swatch";
import type { FinishKey } from "@/lib/commerce/types";

const meta: Meta<typeof Swatch> = {
  title: "UI/Swatch",
  component: Swatch,
  args: { colorHex: "#ff4415", finish: "gloss", label: "Gloss Ember Orange" },
};
export default meta;

type Story = StoryObj<typeof Swatch>;
export const Default: Story = {};

const finishes: { finish: FinishKey; colorHex: string; label: string }[] = [
  { finish: "gloss", colorHex: "#0b0b0d", label: "Gloss Black" },
  { finish: "matte", colorHex: "#3a3d42", label: "Matte Gunmetal" },
  { finish: "satin", colorHex: "#1f3a5f", label: "Satin Steel Blue" },
  { finish: "chrome", colorHex: "#c9ccd1", label: "Chrome Silver" },
  { finish: "carbon", colorHex: "#15151a", label: "Carbon Fiber" },
  { finish: "colorShift", colorHex: "#5b3df5", label: "Color-Shift Nebula" },
];

/** Keyboard-accessible radiogroup: arrow keys / tab move between swatches. */
export const RadioGroup: Story = {
  render: function Render() {
    const [selected, setSelected] = useState(finishes[0].label);
    return (
      <div role="radiogroup" aria-label="Finish" className="flex gap-3">
        {finishes.map((f) => (
          <Swatch
            key={f.label}
            {...f}
            selected={selected === f.label}
            onSelect={() => setSelected(f.label)}
          />
        ))}
      </div>
    );
  },
};
