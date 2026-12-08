import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { TestCardOption } from "@guest/components/guest-booking/TestPayment";
import { BookingMain } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Test card radio",
  component: TestCardOption,
  tags: ["autodocs"],
  args: { method: "", onChange: fn() },
  argTypes: { method: { control: "inline-radio", options: ["", "TEST"] }, onChange: { control: false } },
  render: function Render(args) {
    const [method, setMethod] = useState(args.method);
    return <BookingMain><TestCardOption {...args} method={method} onChange={next => { setMethod(next); args.onChange(next); }} /></BookingMain>;
  },
} satisfies Meta<typeof TestCardOption>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Unselected: Story = {};
export const Selected: Story = { args: { method: "TEST" } };
export const Invalid: Story = { args: { error: "Select the test payment method." } };
