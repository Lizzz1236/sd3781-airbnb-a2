import type { Meta, StoryObj } from "@storybook/react";
import { ChatTripContext } from "@guest/components/R6Chat";
import { validTrip, noDatesTrip, oneNightTrip } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Chat/Trip context", component: ChatTripContext, tags: ["autodocs"], args: { trip: validTrip } } satisfies Meta<typeof ChatTripContext>;
export default meta;
type Story = StoryObj<typeof meta>;
export const FamilyTrip: Story = { name: "Family trip and edit link" };
export const OneNight: Story = { name: "One-night trip", args: { trip: oneNightTrip } };
export const DatesNotSelected: Story = { name: "Dates not selected", args: { trip: noDatesTrip } };
