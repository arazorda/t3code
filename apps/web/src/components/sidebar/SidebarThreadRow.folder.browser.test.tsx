import { EnvironmentId, ProviderDriverKind, ProviderInstanceId } from "@t3tools/contracts";
import { previewThreads } from "@t3tools/client-runtime/thread-row-preview-threads";
import { describe, expect, it } from "vite-plus/test";

import "~/index.css";
import { render } from "../../../test/render";
import { DEFAULT_SIDEBAR_ROW_LAYOUT, resolveSidebarRowLayout } from "./sidebarRowLayout";
import { SidebarThreadRow, type SidebarProviderEntry } from "./SidebarThreadRow";

const codex = ProviderInstanceId.make("codex");
const entries = new Map<string, SidebarProviderEntry>([
  [
    codex,
    {
      instanceId: codex,
      driverKind: ProviderDriverKind.make("codex"),
      enabled: true,
      displayName: "Codex",
      models: [],
    },
  ],
]);
const sample = previewThreads({
  environmentId: EnvironmentId.make("local"),
  providerInstanceId: codex,
  now: Date.parse("2026-06-02T00:00:00.000Z"),
  random: null,
})[0]!;
const noop = () => {};

async function renderFolderRow(layout: typeof DEFAULT_SIDEBAR_ROW_LAYOUT) {
  const screen = await render(
    <ul className="w-64 bg-sidebar">
      <SidebarThreadRow
        preview
        thread={sample.thread}
        variant="folder"
        layout={layout}
        variantAction="settle"
        settlementSupported
        snoozeSupported
        pinningSupported
        multiplePullRequestsSupported={false}
        isPinned={false}
        dropVerb={null}
        dragOverPinned={false}
        sweepAction={null}
        snoozeWakeLabelText={null}
        wokeAt={null}
        isActive={false}
        isRouteThread={false}
        readOpensPullRequestsInRightPanel={() => false}
        jumpLabel={null}
        environmentLabel={null}
        environmentMachine="server"
        project={sample.project}
        projectDisplayName={sample.project.title}
        providerEntryByInstanceId={entries}
        timestampFormat="locale"
        onThreadClick={noop}
        onThreadActivate={noop}
        onStartRename={noop}
        onRenameTitleChange={noop}
        onCommitRename={noop}
        onCancelRename={noop}
        isRenaming={false}
        renamingTitle=""
        onContextMenu={noop}
        onSettle={noop}
        onActionSweepStart={noop}
        onUnsettle={noop}
        onSnooze={noop}
        onUnsnooze={noop}
        onUnpin={noop}
        onAcknowledgeWoke={noop}
      />
    </ul>,
  );
  const row = screen.container.querySelector<HTMLElement>("[data-testid=sidebar-row-folder]")!;
  const title = screen.getByText(sample.thread.title).element();
  return Object.assign(screen, { row, title });
}

describe("one-line folder rows", () => {
  it("lead the title with the provider's icon, keeping the title where it was", async () => {
    await using shown = await renderFolderRow(DEFAULT_SIDEBAR_ROW_LAYOUT);
    const icon = shown.row.querySelector("[data-testid=sidebar-row-leading-provider]");
    expect(icon?.querySelector("svg, img")).not.toBeNull();
    const iconBox = icon!.getBoundingClientRect();
    const titleLeft = shown.title.getBoundingClientRect().left;
    expect(iconBox.right).toBeLessThanOrEqual(titleLeft);
    // Without the icon the title starts past the folder's chevron and icon (ps-9): the same place.
    await using hidden = await renderFolderRow(resolveSidebarRowLayout({ hidden: ["agents"] }));
    expect(hidden.row.querySelector("[data-testid=sidebar-row-leading-provider]")).toBeNull();
    expect(
      hidden.title.getBoundingClientRect().left - hidden.row.getBoundingClientRect().left,
    ).toBe(titleLeft - shown.row.getBoundingClientRect().left);
  });
});
