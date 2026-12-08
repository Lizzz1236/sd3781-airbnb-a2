import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { ConfirmationActions } from "@guest/components/guest-booking/CheckoutSections";
import { detailLink } from "@guest/lib/r6Catalog";
import { BookingMain, bookingStay } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Confirmation actions",
  component: ConfirmationActions,
  tags: ["autodocs"],
  args: { s: bookingStay },
  argTypes: { s: { control: false } },
  decorators: [Story => <BookingMain><Story /></BookingMain>],
  parameters: { docs: { description: { component: "Real confirmation links return to explore stays or open the selected stay's local demo chat. The host-chat stories exercise local message storage, not a network conversation." } } },
} satisfies Meta<typeof ConfirmationActions>;
export default meta;
type Story = StoryObj<typeof meta>;
export const ExploreOrMessage: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Explore other stays" })).toHaveAttribute("href", "#home");
    await expect(canvas.getByRole("link", { name: "Open local demo chat" })).toHaveAttribute("href", detailLink(args.s, "chat"));
  },
};
