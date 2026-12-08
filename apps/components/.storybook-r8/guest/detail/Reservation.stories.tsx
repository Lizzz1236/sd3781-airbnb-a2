import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { ReserveCard } from "@guest/components/R6Listing";
import { apartment, validTrip, noDatesTrip, oneNightTrip } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Reservation summary", component: ReserveCard, tags: ["autodocs"], args: { s: apartment, trip: validTrip }, decorators: [Story => <div style={{ maxWidth: 340 }}><Story /></div>] } satisfies Meta<typeof ReserveCard>;
export default meta;
type Story = StoryObj<typeof meta>;
export const TwoNights: Story = { name: "Two nights with review CTA", play: async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await expect(canvas.getByTestId("trip-total")).toHaveTextContent("HK$" + (apartment.rate * 2).toLocaleString("en-HK"));
  await expect(canvas.getByRole("link", { name: "Review trip" })).toHaveAttribute("href", "#booking/stay2572/review");
} };
export const OneNight: Story = { name: "One-night reservation", args: { trip: oneNightTrip } };
export const DatesNotSelected: Story = { name: "Choose dates and review", args: { trip: noDatesTrip } };
export const InvalidDates: Story = { name: "Check-out before check-in", args: { trip: { ...validTrip, checkout: validTrip.checkin } } };
export const CheckoutSummary: Story = { name: "Shared checkout price summary", args: { checkout: true } };
