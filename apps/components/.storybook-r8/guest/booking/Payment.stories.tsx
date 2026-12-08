import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { TestPaymentPanel } from "@guest/components/guest-booking/TestPayment";
import { BookingMain } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Test payment panel",
  component: TestPaymentPanel,
  tags: ["autodocs"],
  args: { method: "", agree: false, errors: {}, setMethod: fn(), setAgree: fn() },
  argTypes: { method: { control: "inline-radio", options: ["", "TEST"] }, setMethod: { control: false }, setAgree: { control: false } },
  render: function Render(args) {
    const [method, setMethod] = useState(args.method);
    const [agree, setAgree] = useState(args.agree);
    return <BookingMain><TestPaymentPanel {...args} method={method} agree={agree} setMethod={next => { setMethod(next); args.setMethod(next); }} setAgree={next => { setAgree(next); args.setAgree(next); }} /></BookingMain>;
  },
  parameters: { docs: { description: { component: "The sole production payment option is TEST card. It never collects card numbers or charges money. Native radio and checkbox validation comes from demo form submission." } } },
} satisfies Meta<typeof TestPaymentPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Unselected: Story = {};
export const TestCardSelected: Story = { args: { method: "TEST" } };
export const ReviewedAndSelected: Story = { args: { method: "TEST", agree: true } };
export const ValidationErrors: Story = { args: { errors: { method: "Select the test payment method.", agree: "Review your trip details before continuing." } } };
export const SelectAndReview: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const radio = canvas.getByRole("radio", { name: /TEST card/ });
    const checkbox = canvas.getByRole("checkbox", { name: "I’ve reviewed my trip details." });
    await expect(radio).not.toBeChecked();
    await userEvent.click(radio);
    await expect(radio).toBeChecked();
    await expect(args.setMethod).toHaveBeenCalledWith("TEST");
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
    await userEvent.click(checkbox);
    await expect(checkbox).not.toBeChecked();
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
  },
};
