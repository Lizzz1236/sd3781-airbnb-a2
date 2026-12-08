import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "@storybook/test";
import { OptionalGuestDetails } from "@guest/components/guest-booking/GuestDetails";
import { SAMPLE_GUEST, useGuestBooking, type GuestBookingInitialState } from "@guest/components/guest-booking/guestBooking";
import { BookingMain } from "./fixtures";

function OptionalDetailsExample({ initial }: { initial?: GuestBookingInitialState }) {
  const { guest, errors, update } = useGuestBooking(initial);
  return <BookingMain><OptionalGuestDetails guest={guest} errors={errors} update={update} /></BookingMain>;
}
const meta = {
  title: "Guest site/Booking/Optional check-in details",
  component: OptionalDetailsExample,
  tags: ["autodocs"],
  argTypes: { initial: { control: false } },
} satisfies Meta<typeof OptionalDetailsExample>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Collapsed: Story = {};
export const Expanded: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Optional check-in details"));
    await expect(canvas.getByRole("combobox", { name: "Gender (optional)" })).toBeVisible();
    await expect(canvas.getByRole("combobox", { name: "Passport issuing country / region (optional)" })).not.toBeRequired();
  },
};
export const SampleOptionalDetails: Story = {
  args: { initial: { guest: { ...SAMPLE_GUEST, alternate: "+82 10 5555 0182", gender: "Prefer not to say", issuing: "HK" } } },
  play: Expanded.play,
};
export const InvalidAlternatePhone: Story = {
  args: { initial: { guest: { ...SAMPLE_GUEST, alternate: SAMPLE_GUEST.phone }, errors: { alternate: "Use a different sample alternate number, or leave it blank." } } },
  play: Expanded.play,
};
