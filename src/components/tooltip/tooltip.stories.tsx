import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tooltip } from "./tooltip.component";

const meta = {
  title: "Components/Data Display/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  args: {
    children: "ISB",
    title: "ISB",
    subtitle: "Informationssicherheitsbeauftragte",
    body: "Steuert und koordiniert den Sicherheitsprozess und berichtet an die Leitung.",
    position: "top",
    underline: "wavy",
    closeButton: false,
  },
  argTypes: {
    position: {
      control: "inline-radio",
      options: ["top", "bottom", "left", "right"],
      description: "Preferred side; flips to the opposite side near the viewport edge.",
    },
    underline: {
      control: "inline-radio",
      options: ["wavy", "solid"],
      description: "Underline style of the trigger text.",
    },
    closeButton: { control: "boolean", description: "Shows an X button in the header." },
    title: { control: "text" },
    subtitle: { control: "text" },
    body: { control: "text" },
  },
  render: (args) => (
    <p style={{ maxWidth: 480, lineHeight: 1.8, margin: "160px auto" }}>
      Die Leitung benennt eine Person als <Tooltip {...args} />, die den Prozess steuert.
    </p>
  ),
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCloseButton: Story = { args: { closeButton: true } };

export const Bottom: Story = { args: { position: "bottom" } };

export const Left: Story = { args: { position: "left" } };

export const Right: Story = { args: { position: "right" } };

export const SolidUnderline: Story = { args: { underline: "solid" } };

export const BodyOnly: Story = { args: { title: undefined, subtitle: undefined } };

/** Triggers at the viewport edges flip to the side with enough room. */
export const NearEdges: Story = {
  render: (args) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <Tooltip {...args}>top-left</Tooltip>
      <Tooltip {...args} position="right">
        right at edge
      </Tooltip>
    </div>
  ),
};
