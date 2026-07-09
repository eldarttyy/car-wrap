import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Image from "next/image";
import { CompareSlider } from "./compare-slider";
import { ColorTintedImage } from "./color-tinted-image";

const meta: Meta<typeof CompareSlider> = {
  title: "UI/CompareSlider",
  component: CompareSlider,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof CompareSlider>;

/** Drag the handle, or focus it and use ArrowLeft/ArrowRight/Home/End. */
export const Default: Story = {
  render: () => (
    <div className="max-w-lg">
      <CompareSlider
        label="Ford F-150"
        before={
          <div className="relative h-full w-full grayscale">
            <Image src="/images/vehicles/truck.svg" alt="Stock Ford F-150" fill className="object-contain" />
          </div>
        }
        after={
          <ColorTintedImage
            src="/images/vehicles/truck.svg"
            alt="Ford F-150 wrapped in matte gunmetal"
            colorHex="#3a3d42"
            finish="matte"
            className="h-full w-full"
          />
        }
      />
    </div>
  ),
};
