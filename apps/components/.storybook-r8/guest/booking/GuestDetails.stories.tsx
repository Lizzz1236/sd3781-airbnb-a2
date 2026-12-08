import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "@storybook/test";
import { GuestDetailsPanel } from "@guest/components/guest-booking/GuestDetails";
import { SAMPLE_GUEST, useGuestBooking, validateGuestBooking, type GuestBookingInitialState } from "@guest/components/guest-booking/guestBooking";
import { BookingMain, validTrip } from "./fixtures";

type ExampleProps = { initial?: GuestBookingInitialState; sampleProfile: boolean };
function DetailsExample({ initial, sampleProfile }: ExampleProps) {
  const state = useGuestBooking(initial);
  return <BookingMain><GuestDetailsPanel state={state} sampleProfile={sampleProfile} /></BookingMain>;
}
const meta = {
  title: "Guest site/Booking/Guest details",
  component: DetailsExample,
  tags: ["autodocs"],
  args: { sampleProfile: false },
  argTypes: { initial: { control: false } },
  parameters: { docs: { description: { component: "The production guest-details panel and in-memory state hook, including invented sample data, required fields, region choices, optional check-in fields, and inline validation. No real guest or payment details are needed." } } },
} satisfies Meta<typeof DetailsExample>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Empty: Story = {};
export const TestGuest: Story = {
  args: { initial: { guest: { ...SAMPLE_GUEST } } },
};
export const FillTestGuest: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Use test guest" }));
    await expect(canvas.getByRole("textbox", { name: "Full name as on ID" })).toHaveValue(SAMPLE_GUEST.name);
    await expect(canvas.getByRole("textbox", { name: "Email" })).toHaveValue(SAMPLE_GUEST.email);
    await expect(canvas.getByRole("combobox", { name: "Country / region of residence" })).toHaveValue("HK");
  },
};
export const SampleProfile: Story = {
  args: { sampleProfile: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Fill from sample profile" }));
    await expect(canvas.getByRole("textbox", { name: "Full name as on ID" })).toHaveValue(SAMPLE_GUEST.name);
  },
};
export const InvalidGuest: Story = {
  args: { initial: {
    guest: { ...SAMPLE_GUEST, name: "Alex123", email: "invalid", phone: "202", residence: "" },
    errors: validateGuestBooking({ guest: { ...SAMPLE_GUEST, name: "Alex123", email: "invalid", phone: "202", residence: "" }, trip: validTrip(), method: "TEST", agree: true, reviewed: true }),
  } },
};
export const OptionalDetails: Story = {
  args: { initial: { guest: { ...SAMPLE_GUEST } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Optional check-in details"));
    await userEvent.type(canvas.getByRole("textbox", { name: "Alternate / local phone (optional)" }), "+82 10 5555 0182");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Gender (optional)" }), "Prefer not to say");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Passport issuing country / region (optional)" }), "HK");
    await expect(canvas.getByRole("textbox", { name: "Alternate / local phone (optional)" })).toHaveValue("+82 10 5555 0182");
    await expect(canvas.getByRole("combobox", { name: "Gender (optional)" })).toHaveValue("Prefer not to say");
  },
};
export const DuplicateAlternateNumber: Story = {
  args: { initial: {
    guest: { ...SAMPLE_GUEST, alternate: SAMPLE_GUEST.phone },
    errors: { alternate: "Use a different sample alternate number, or leave it blank." },
  } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Optional check-in details"));
    const alternate = canvas.getByRole("textbox", { name: "Alternate / local phone (optional)" });
    await expect(alternate).toHaveAttribute("aria-invalid", "true");
    await userEvent.clear(alternate);
    await expect(alternate).toHaveAttribute("aria-invalid", "false");
  },
};
