import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { useScreenRefresh } from "../../hooks/use-screen-refresh/use-screen-refresh.hook";
import { Button } from "../button/button.component";
import { Text } from "../text/text.component";
import { ScreenRefresh } from "./screen-refresh.component";

const meta = {
  title: "Components/Layout/ScreenRefresh",
  component: ScreenRefresh,
  tags: ["autodocs"],
  argTypes: {
    frame: { control: false },
  },
  args: { frame: null },
} satisfies Meta<typeof ScreenRefresh>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Refreshes on request. */
export const Manual: Story = {
  render: () => {
    function Demo() {
      const { frame, refresh } = useScreenRefresh();

      return (
        <>
          <Button onClick={refresh}>Refresh screen</Button>
          <ScreenRefresh frame={frame} />
        </>
      );
    }

    return <Demo />;
  },
};

/** Refreshes by itself every three pages. */
export const EveryFewSteps: Story = {
  render: () => {
    function Demo() {
      const [page, setPage] = useState(1);
      const { frame } = useScreenRefresh({ step: page, every: 3 });

      return (
        <>
          <Text>Page {page}</Text>
          <Button onClick={() => setPage(page + 1)}>Next page</Button>
          <ScreenRefresh frame={frame} />
        </>
      );
    }

    return <Demo />;
  },
};
