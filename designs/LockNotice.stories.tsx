import type { Meta, StoryObj } from "@storybook/react-vite";
import { LockNotice } from "./LockNotice";

const meta = { title: "LockNotice", component: LockNotice } satisfies Meta<typeof LockNotice>;

export default meta;

type Story = StoryObj<typeof meta>;

export const JustLocked: Story = { name: "방금 잠김", args: { remainingSeconds: 600 } };

export const OneMinuteLeft: Story = { name: "1분 남음", args: { remainingSeconds: 40 } };
