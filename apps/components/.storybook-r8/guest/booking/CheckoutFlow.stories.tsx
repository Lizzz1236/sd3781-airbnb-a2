import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, waitFor, within } from "@storybook/test";
import { Checkout } from "@guest/components/R6Checkout";
import { detailLink } from "@guest/lib/r6Catalog";
import { DEFAULT_TRIP, type Trip } from "@guest/lib/r6Trip";
import { bookingStay, validTrip } from "./fixtures";

type CheckoutFlowProps = {
  initialStep: string;
  initialTrip: Trip;
  sampleProfile: boolean;
  openAccount: () => void;
};
function CheckoutFlow({ initialStep, initialTrip, sampleProfile, openAccount }: CheckoutFlowProps) {
  const [step, setStep] = useState(initialStep);
  const [trip, setTrip] = useState(initialTrip);
  useEffect(() => {
    function readRoute() {
      const [root, id, next] = window.location.hash.slice(1).split("/");
      if (root === "booking" && id === encodeURIComponent(bookingStay.id)) setStep(next || "review");
    }
    window.addEventListener("hashchange", readRoute);
    return () => window.removeEventListener("hashchange", readRoute);
  }, []);
  return <Checkout s={bookingStay} trip={trip} setTrip={setTrip} step={step} sampleProfile={sampleProfile} openAccount={openAccount} />;
}
const meta = {
  title: "Guest site/Booking/Checkout flow and guards",
  component: CheckoutFlow,
  tags: ["autodocs"],
  args: { initialStep: "review", initialTrip: validTrip(), sampleProfile: false, openAccount: fn() },
  argTypes: { initialStep: { control: "inline-radio", options: ["review", "guest", "confirmed"] }, openAccount: { control: false } },
  beforeEach: ({ args }) => {
    const previous = window.location.href;
    window.history.replaceState(null, "", `#booking/${encodeURIComponent(bookingStay.id)}/${args.initialStep}`);
    return () => window.history.replaceState(null, "", previous);
  },
  parameters: { docs: { description: { component: "The actual Checkout composition, not a page iframe. A minimal hash listener supplies the same step prop as the guest router. Trip review remains required before guest details or confirmation, and only invented guest data plus TEST card can complete the demo." } } },
} satisfies Meta<typeof CheckoutFlow>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Review: Story = {};
export const MissingDates: Story = {
  args: { initialTrip: { ...DEFAULT_TRIP } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Continue as guest" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Choose both check-in and check-out dates.");
    await expect(canvas.getByRole("heading", { name: "Review your trip" })).toBeVisible();
  },
};
export const DirectGuestRoute: Story = {
  args: { initialStep: "guest" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent("Review your trip and complete guest details to continue.");
    await expect(canvas.getByRole("heading", { name: "Review your trip" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Continue as guest" }));
    await expect(await canvas.findByRole("heading", { level: 1, name: "Guest details & payment" })).toBeVisible();
  },
};
export const DirectConfirmationRoute: Story = {
  args: { initialStep: "confirmed" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent("Review your trip and complete guest details to continue.");
    await expect(canvas.queryByRole("heading", { name: "Sample trip confirmation" })).not.toBeInTheDocument();
  },
};
export const CompleteTestCheckout: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Continue as guest" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Complete demo checkout" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Please correct the highlighted fields.");
    await waitFor(() => expect(canvas.getByRole("textbox", { name: "Full name as on ID" })).toHaveFocus());
    await userEvent.click(canvas.getByRole("button", { name: "Use test guest" }));
    await userEvent.click(canvas.getByRole("radio", { name: /TEST card/ }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "I’ve reviewed my trip details." }));
    await userEvent.click(canvas.getByRole("button", { name: "Complete demo checkout" }));
    await expect(await canvas.findByRole("heading", { name: "Sample trip confirmation" })).toBeVisible();
    await expect(canvas.getByText("No booking created. No charge.")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Open local demo chat" })).toHaveAttribute("href", detailLink(bookingStay, "chat"));
    await expect(canvas.queryByRole("textbox", { name: "Email" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "Explore other stays" })).toHaveAttribute("href", "#home");
  },
};
export const EditTripAndReturnToDetails: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Continue as guest" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Use test guest" }));
    await userEvent.click(canvas.getByRole("button", { name: "Back to trip review" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Increase children" }));
    await userEvent.click(canvas.getByRole("button", { name: "Continue as guest" }));
    await expect(await canvas.findByRole("textbox", { name: "Full name as on ID" })).toHaveValue("");
    await expect(canvas.getByTestId("price-summary")).toHaveTextContent("1 child");
    await userEvent.click(canvas.getByRole("button", { name: "Use test guest" }));
  },
};
