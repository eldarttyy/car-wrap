import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ColorTintedImage } from "./color-tinted-image";

const meta: Meta<typeof ColorTintedImage> = {
  title: "UI/ColorTintedImage",
  component: ColorTintedImage,
  args: {
    src: "/images/vehicles/car.svg",
    alt: "Sedan wrap preview",
    colorHex: "#ff4415",
    finish: "gloss",
  },
  argTypes: {
    finish: {
      control: "select",
      options: ["gloss", "matte", "satin", "chrome", "carbon", "colorShift"],
    },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof ColorTintedImage>;

export const Default: Story = {
  render: (args) => (
    <div className="h-64 w-full max-w-md">
      <ColorTintedImage {...args} className="h-full w-full" />
    </div>
  ),
};
