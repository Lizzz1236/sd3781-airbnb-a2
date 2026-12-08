import type { Meta, StoryObj } from "@storybook/react";
import { HomeIntro, HomeDestination } from "@guest/components/guest-home/Home";
const meta = { title: "Guest site/Home/Introduction and destination", component: HomeIntro } satisfies Meta<typeof HomeIntro>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Introduction: Story = {};
export const IntroductionMobile: Story = { parameters: { guestWidth: 390, viewport: { defaultViewport: "mobile1" } } };
export const FixedDestination: Story = { render: () => <HomeDestination />, parameters: { guestWidth: 340 } };
