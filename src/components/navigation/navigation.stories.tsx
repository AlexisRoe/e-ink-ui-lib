import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Navigation } from "./navigation.component";

const meta = {
  title: "Components/Layout/Navigation",
  component: Navigation,
  tags: ["autodocs"],
  argTypes: {
    orientation: {
      control: "radio",
      options: ["vertical", "horizontal"],
    },
    withBorder: { control: "boolean" },
    fullWidth: { control: "boolean" },
    withSubmenuDividers: { control: "boolean" },
  },
} satisfies Meta<typeof Navigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {
  args: {
    orientation: "vertical",
    children: null,
  },
  render: (args) => (
    <Navigation {...args}>
      <Navigation.Item target="/" icon="home" label="Home" />
      <Navigation.Item label="Products" icon="folder">
        <Navigation.Item target="/products/new" label="New" />
        <Navigation.Item target="/products/archived" label="Archived" />
      </Navigation.Item>
      <Navigation.Item target="/settings" icon="settings" label="Settings" />
    </Navigation>
  ),
};

export const Horizontal: Story = {
  args: {
    orientation: "horizontal",
    children: null,
  },
  render: (args) => (
    <Navigation {...args}>
      <Navigation.Item target="/" icon="home" label="Home" />
      <Navigation.Item label="Products" icon="folder">
        <Navigation.Item target="/products/new" label="New" />
        <Navigation.Item target="/products/archived" label="Archived" />
      </Navigation.Item>
      <Navigation.Item target="/settings" icon="settings" label="Settings" />
    </Navigation>
  ),
};

function NavigationWithSelection() {
  const [selected, setSelected] = useState<{ target: string; index: number } | null>(null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Navigation onSelect={(target, index) => setSelected({ target, index })}>
        <Navigation.Item target="/" icon="home" label="Home" />
        <Navigation.Item target="/reports" icon="file" label="Reports" />
        <Navigation.Item label="Team" icon="users">
          <Navigation.Item target="/team/members" label="Members" />
          <Navigation.Item target="/team/roles" label="Roles" />
        </Navigation.Item>
      </Navigation>
      <div>Selected: {selected ? `${selected.target} (index ${selected.index})` : "none"}</div>
    </div>
  );
}

export const WithSelectCallback: Story = {
  args: {
    children: null,
  },
  render: () => <NavigationWithSelection />,
};

export const WithoutBorder: Story = {
  args: {
    withBorder: false,
    children: null,
  },
  render: (args) => (
    <Navigation {...args}>
      <Navigation.Item target="/" icon="home" label="Home" />
      <Navigation.Item label="Products" icon="folder">
        <Navigation.Item target="/products/new" label="New" />
        <Navigation.Item target="/products/archived" label="Archived" />
      </Navigation.Item>
      <Navigation.Item target="/settings" icon="settings" label="Settings" />
    </Navigation>
  ),
};

export const NotFullWidth: Story = {
  args: {
    fullWidth: false,
    children: null,
  },
  render: (args) => (
    <div style={{ width: 480, border: "1px dashed grey" }}>
      <Navigation {...args}>
        <Navigation.Item target="/" icon="home" label="Home" />
        <Navigation.Item label="Products" icon="folder">
          <Navigation.Item target="/products/new" label="New" />
          <Navigation.Item target="/products/archived" label="Archived" />
        </Navigation.Item>
        <Navigation.Item target="/settings" icon="settings" label="Settings" />
      </Navigation>
    </div>
  ),
};

/**
 * A sidebar tree with the current location highlighted: submenus are
 * controlled so the branch containing the current page starts open, and
 * inline submenus stay open while other items are clicked.
 */
export const TreeWithCurrentItem: Story = {
  args: {
    orientation: "vertical",
    withSubmenuDividers: false,
    children: null,
  },
  render: function Render(args) {
    const [current, setCurrent] = useState("/course/1-2");
    const [openIds, setOpenIds] = useState<Record<string, boolean>>({ course: true, "1": true });
    const openProps = (id: string) => ({
      open: openIds[id] ?? false,
      onOpenChange: (open: boolean) => setOpenIds((ids) => ({ ...ids, [id]: open })),
    });
    return (
      <Navigation {...args} onSelect={setCurrent}>
        <Navigation.Item target="/" icon="home" label="Home" current={current === "/"} />
        <Navigation.Item label="Course" icon="list" {...openProps("course")}>
          <Navigation.Item target="/course" label="Overview" current={current === "/course"} />
          <Navigation.Item label="1. Basics" {...openProps("1")}>
            <Navigation.Item
              target="/course/1-1"
              label="1.1 Terms"
              current={current === "/course/1-1"}
            />
            <Navigation.Item
              target="/course/1-2"
              label="1.2 Laws"
              current={current === "/course/1-2"}
            />
          </Navigation.Item>
          <Navigation.Item label="2. Standards" {...openProps("2")}>
            <Navigation.Item
              target="/course/2-1"
              label="2.1 ISO 27001"
              current={current === "/course/2-1"}
            />
          </Navigation.Item>
        </Navigation.Item>
        <Navigation.Item
          target="/settings"
          icon="settings"
          label="Settings"
          current={current === "/settings"}
        />
      </Navigation>
    );
  },
};
