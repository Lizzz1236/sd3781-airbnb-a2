import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, waitFor, within } from "@storybook/test";
import { GuestCheckoutForm } from "@guest/components/guest-booking/GuestCheckoutForm";
import { SAMPLE_GUEST, useGuestBooking, type GuestBookingInitialState } from "@guest/components/guest-booking/guestBooking";
import { BookingMain, validTrip } from "./fixtures";

type FormExampleProps = {
  initial?: GuestBookingInitialState;
  reviewed: boolean;
  sampleProfile: boolean;
  onComplete: () => void;
  onBack: () => void;
};
function FormExample({ initial, ...args }: FormExampleProps) {
  const state = useGuestBooking(initial);
  return <BookingMain><GuestCheckoutForm {...args} state={state} trip={validTrip()} /></BookingMain>;
}
const meta = {
  title: "Guest site/Booking/Guest form and validation",
  component: FormExample,
  tags: ["autodocs"],
  args: { reviewed: true, sampleProfile: false, onComplete: fn(), onBack: fn() },
  argTypes: { initial: { control: false }, onComplete: { control: false }, onBack: { control: false } },
  parameters: { docs: { description: { component: "Production guest form and state hook. Invalid submission highlights fields and focuses the first invalid input. Completion clears invented guest details and test payment selection; editing clears guest details and errors." } } },
} satisfies Meta<typeof FormExample>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const ReadyToComplete: Story = { args: { initial: { guest: { ...SAMPLE_GUEST }, method: "TEST", agree: true } } };
export const InvalidSubmitThenCorrect: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Complete demo checkout" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Please correct the highlighted fields.");
    const name = canvas.getByRole("textbox", { name: "Full name as on ID" });
    await waitFor(() => expect(name).toHaveFocus());
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(args.onComplete).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Use test guest" }));
    await userEvent.click(canvas.getByRole("radio", { name: /TEST card/ }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "I’ve reviewed my trip details." }));
    await userEvent.click(canvas.getByRole("button", { name: "Complete demo checkout" }));
    await expect(args.onComplete).toHaveBeenCalled();
    await expect(name).toHaveValue("");
    await expect(canvas.getByRole("radio", { name: /TEST card/ })).not.toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "I’ve reviewed my trip details." })).not.toBeChecked();
    // Leave a usable test-filled form after checking production completion clearing.
    await userEvent.click(canvas.getByRole("button", { name: "Use test guest" }));
    await userEvent.click(canvas.getByRole("radio", { name: /TEST card/ }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "I’ve reviewed my trip details." }));
  },
};
export const EditBackToReview: Story = {
  args: { initial: { guest: { ...SAMPLE_GUEST }, method: "TEST", agree: true } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Back to trip review" }));
    await expect(args.onBack).toHaveBeenCalled();
    await expect(canvas.getByRole("textbox", { name: "Full name as on ID" })).toHaveValue("");
    // The production edit action retains test method/agreement while clearing guest fields.
    await expect(canvas.getByRole("radio", { name: /TEST card/ })).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Use test guest" }));
  },
};
export const TripReviewRequired: Story = {
  args: { reviewed: false, initial: { guest: { ...SAMPLE_GUEST }, method: "TEST", agree: true } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Complete demo checkout" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Please correct the highlighted fields.");
    await expect(args.onComplete).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Back to trip review" }));
    await expect(args.onBack).toHaveBeenCalled();
  },
};
