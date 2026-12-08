import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { TripReviewCheckbox } from "@guest/components/guest-booking/TestPayment";
import { BookingMain } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Reviewed trip checkbox",
  component: TripReviewCheckbox,
  tags: ["autodocs"],
  args: { agree: false, onChange: fn() },
  argTypes: { onChange: { control: false } },
  render: function Render(args) {
    const [agree, setAgree] = useState(args.agree);
    return <BookingMain><TripReviewCheckbox {...args} agree={agree} onChange={next => { setAgree(next); args.onChange(next); }} /></BookingMain>;
  },
} satisfies Meta<typeof TripReviewCheckbox>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Unchecked: Story = {};
export const Checked: Story = { args: { agree: true } };
export const Invalid: Story = { args: { error: "Review your trip details before continuing." } };
