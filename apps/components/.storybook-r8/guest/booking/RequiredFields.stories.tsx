import type { Meta, StoryObj } from "@storybook/react";
import { RequiredGuestFields } from "@guest/components/guest-booking/GuestDetails";
import { SAMPLE_GUEST, useGuestBooking, type GuestBookingInitialState } from "@guest/components/guest-booking/guestBooking";
import { BookingMain } from "./fixtures";

function RequiredFieldsExample({ initial }: { initial?: GuestBookingInitialState }) {
  const { guest, errors, update } = useGuestBooking(initial);
  return <BookingMain><RequiredGuestFields guest={guest} errors={errors} update={update} /></BookingMain>;
}
const meta = {
  title: "Guest site/Booking/Required guest fields",
  component: RequiredFieldsExample,
  tags: ["autodocs"],
  argTypes: { initial: { control: false } },
} satisfies Meta<typeof RequiredFieldsExample>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Empty: Story = {};
export const TestGuest: Story = { args: { initial: { guest: { ...SAMPLE_GUEST } } } };
export const ResidenceRequired: Story = { args: { initial: { guest: { ...SAMPLE_GUEST, residence: "" }, errors: { residence: "Choose your sample country or region of residence." } } } };
