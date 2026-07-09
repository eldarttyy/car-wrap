import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RatingStars } from "./rating-stars";

const meta: Meta<typeof RatingStars> = {
  title: "UI/RatingStars",
  component: RatingStars,
  args: { rating: 4.5, reviewCount: 128 },
  argTypes: { rating: { control: { type: "range", min: 0, max: 5, step: 0.5 } } },
};
export default meta;

type Story = StoryObj<typeof RatingStars>;
export const Default: Story = {};
export const Perfect: Story = { args: { rating: 5, reviewCount: 42 } };
export const Low: Story = { args: { rating: 2, reviewCount: 3 } };
