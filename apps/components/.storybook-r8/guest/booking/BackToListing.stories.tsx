import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { BackToListing } from "@guest/components/guest-booking/CheckoutSections";
import { detailLink } from "@guest/lib/r6Catalog";
import { BookingMain, bookingStay } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Back to listing",
  component: BackToListing,
  tags: ["autodocs"],
  args: { s: bookingStay },
  argTypes: { s: { control: false } },
  decorators: [Story => <BookingMain><Story /></BookingMain>],
} satisfies Meta<typeof BackToListing>;
export default meta;
type Story = StoryObj<typeof meta>;
export const SelectedStay: Story = {
  play: async ({ canvasElement, args }) => {
    await expect(within(canvasElement).getByRole("link", { name: `Back to ${args.s.name}` })).toHaveAttribute("href", detailLink(args.s));
  },
};
