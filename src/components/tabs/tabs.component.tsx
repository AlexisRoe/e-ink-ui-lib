import type { HTMLAttributes, KeyboardEvent, ReactElement } from "react";
import { Children, isValidElement, useId, useRef, useState } from "react";
import { cx } from "../../utils/cx.utils";
import { Card } from "../card/card.component";
import type { SegmentedItemProps } from "../segmented/segmented.component";
import { Segmented } from "../segmented/segmented.component";

import "./tabs.component.css";

/** Props accepted by {@link Tabs}. */
export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** `id` of the {@link Tabs.Item} selected when the component first renders. Defaults to the first item. */
  defaultId?: string;
  /** Stretches the content panel to fill the available height of the parent. Defaults to `false`. */
  fullHeight?: boolean;
  /** Called with the `id` of the tab that was clicked. */
  onChange?: (id: string) => void;
  /**
   * Keeps all panels mounted in one place. The area is always as high as the highest panel, so
   * switching tabs never moves the rest of the page (fewer repaints on e-ink) and panels keep their
   * state. Uses the ARIA tab pattern with arrow keys, Home and End. Defaults to `false`.
   */
  keepMounted?: boolean;
  /** Accessible name of the tab row. Only used with `keepMounted`. */
  label?: string;
}

/** Props accepted by {@link Tabs.Content}. */
export interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Matches this content panel to the {@link Tabs.Item} with the same `id`. */
  id: string;
}

/**
 * Content panel shown when the {@link Tabs.Item} with the same `id` is
 * selected. Rendered full-width, styled like a {@link Card}, flush against
 * the tab row above it (no gap, single shared border line).
 *
 * @example
 * ```tsx
 * <Tabs.Content id="overview">Summary of account activity.</Tabs.Content>
 * ```
 */
function TabsContent({ className, id: _id, children, ...rest }: TabsContentProps) {
  return (
    <Card className={cx("eink-tabs__content", [className ?? "", !!className])} {...rest}>
      {children}
    </Card>
  );
}

/** Index of the tab a key moves to, or `null` for other keys. Arrow keys wrap around. */
function tabIndexForKey(key: string, current: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
      return (current + 1) % count;
    case "ArrowLeft":
      return (current - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

/** Props of {@link MountedTabs}. */
interface MountedTabsProps {
  items: ReactElement<SegmentedItemProps>[];
  contents: ReactElement<TabsContentProps>[];
  activeId: string | null;
  onSelect: (id: string) => void;
  label: string | undefined;
}

/** Tab row and panels of {@link Tabs} with `keepMounted`. */
function MountedTabs({ items, contents, activeId, onSelect, label }: MountedTabsProps) {
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const tabId = (id: string) => `${baseId}-tab-${id}`;
  const panelId = (id: string) => `${baseId}-panel-${id}`;

  const handleKeyDown = (event: KeyboardEvent) => {
    const current = items.findIndex((item) => item.props.id === activeId);
    const next = tabIndexForKey(event.key, current, items.length);
    const item = next === null ? undefined : items[next];

    if (next === null || !item) return;

    event.preventDefault();
    onSelect(item.props.id);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <>
      <div
        className="eink-segmented eink-segmented--full-width"
        role="tablist"
        aria-label={label}
        tabIndex={-1}
        ref={listRef}
        onKeyDown={handleKeyDown}
      >
        <div className="eink-segmented__list" role="presentation">
          {items.map(({ props: { id, className, onClick, children, ...rest } }) => {
            const isActive = id === activeId;

            return (
              <div key={id} className="eink-segmented__item-wrapper" role="presentation">
                <button
                  type="button"
                  {...rest}
                  role="tab"
                  id={tabId(id)}
                  aria-controls={panelId(id)}
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  className={cx(
                    "eink-segmented__item",
                    ["eink-segmented__item--selected", isActive],
                    [className ?? "", !!className],
                  )}
                  onClick={(event) => {
                    onClick?.(event);
                    onSelect(id);
                  }}
                >
                  {children}
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <div className="eink-tabs__panels">
        {contents.map(({ props: { id, className, children, ...rest } }) => (
          <Card
            key={id}
            {...rest}
            role="tabpanel"
            id={panelId(id)}
            aria-labelledby={tabId(id)}
            aria-hidden={id !== activeId}
            className={cx(
              "eink-tabs__content",
              ["eink-tabs__content--hidden", id !== activeId],
              [className ?? "", !!className],
            )}
          >
            {children}
          </Card>
        ))}
      </div>
    </>
  );
}

/**
 * Full-width tab row with a {@link Card}-like content panel below it.
 * Composes {@link Segmented}/{@link Segmented.Item} for the tab row and
 * shows the {@link Tabs.Content} whose `id` matches the selected
 * {@link Tabs.Item}.
 *
 * @example
 * ```tsx
 * <Tabs defaultId="overview" onChange={(id) => track(id)}>
 *   <Tabs.Item id="overview">Overview</Tabs.Item>
 *   <Tabs.Item id="details">Details</Tabs.Item>
 *   <Tabs.Content id="overview">Summary of account activity.</Tabs.Content>
 *   <Tabs.Content id="details">Granular line items and timestamps.</Tabs.Content>
 * </Tabs>
 * ```
 */
export function Tabs({
  className,
  children,
  defaultId,
  fullHeight = false,
  onChange,
  keepMounted = false,
  label,
  ...rest
}: TabsProps) {
  const items: ReactElement<SegmentedItemProps>[] = [];
  const contents: ReactElement<TabsContentProps>[] = [];

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) {
      return;
    }
    if (child.type === Segmented.Item) {
      items.push(child as ReactElement<SegmentedItemProps>);
    } else if (child.type === TabsContent) {
      contents.push(child as ReactElement<TabsContentProps>);
    }
  });

  const [activeId, setActiveId] = useState<string | null>(defaultId ?? items[0]?.props.id ?? null);

  const handleChange = (id: string) => {
    setActiveId(id);
    onChange?.(id);
  };

  const activeContent = contents.find((content) => content.props.id === activeId);

  return (
    <div
      className={cx(
        "eink-tabs",
        [className ?? "", !!className],
        ["eink-tabs--full-height", fullHeight],
      )}
      {...rest}
    >
      {keepMounted ? (
        <MountedTabs
          items={items}
          contents={contents}
          activeId={activeId}
          onSelect={handleChange}
          label={label}
        />
      ) : (
        <>
          <Segmented fullWidth defaultId={activeId ?? undefined} onChange={handleChange}>
            {items}
          </Segmented>
          {activeContent}
        </>
      )}
    </div>
  );
}

Tabs.Item = Segmented.Item;
Tabs.Content = TabsContent;

/** Props accepted by {@link Tabs.Item}, an alias of {@link Segmented.Item}. */
export type TabsItemProps = SegmentedItemProps;
