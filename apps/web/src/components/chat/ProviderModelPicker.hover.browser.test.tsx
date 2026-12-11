import { ProviderDriverKind, ProviderInstanceId } from "@t3tools/contracts";
import { DEFAULT_CLIENT_SETTINGS } from "@t3tools/contracts/settings";
import { expect, it, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { act, fakeTimers, render } from "../../../test/render";
import { __setClientSettingsForTests } from "~/hooks/useSettings";
import { deriveProviderInstanceEntries } from "../../providerInstances";
import { ProviderModelPicker } from "./ProviderModelPicker";

const codexId = ProviderInstanceId.make("codex");
const claudeId = ProviderInstanceId.make("claudeAgent");

function snapshot(instanceId: ProviderInstanceId, driver: string) {
  return {
    instanceId,
    driver: ProviderDriverKind.make(driver),
    enabled: true,
    installed: true,
    version: null,
    status: "ready" as const,
    auth: { status: "authenticated" as const },
    checkedAt: "2026-01-01T00:00:00.000Z",
    models: [],
    slashCommands: [],
    skills: [],
  };
}

function Picker() {
  return (
    <ProviderModelPicker
      environmentId={null}
      activeInstanceId={codexId}
      model="codex-model"
      lockedProvider={null}
      instanceEntries={deriveProviderInstanceEntries([
        snapshot(codexId, "codex"),
        snapshot(claudeId, "claudeAgent"),
      ])}
      keybindings={[]}
      modelOptionsByInstance={
        new Map([
          [codexId, [{ slug: "codex-model", name: "Codex model" }]],
          [claudeId, [{ slug: "claude-model", name: "Claude model" }]],
        ])
      }
      triggerAriaLabel="Choose model"
      onInstanceModelChange={() => {}}
    />
  );
}

async function openPickerAndHoverClaude() {
  await page.getByRole("button", { name: "Choose model" }).click();
  await expect.element(page.getByRole("option", { name: /Codex model/ })).toBeVisible();
  const claudeButton = document.querySelector<HTMLElement>(
    `[data-model-picker-provider="${claudeId}"] button`,
  );
  expect(claudeButton).not.toBeNull();
  // Fake timers run the hover-intent delay now instead of waiting on the clock.
  using _timers = fakeTimers();
  await userEvent.hover(claudeButton!);
  await act(() => vi.runOnlyPendingTimers());
}

it("shows a provider's models on hover by default", async () => {
  __setClientSettingsForTests(DEFAULT_CLIENT_SETTINGS);
  await using _screen = await render(<Picker />);
  await openPickerAndHoverClaude();
  await expect.element(page.getByRole("option", { name: /Claude model/ })).toBeVisible();
  await expect.element(page.getByRole("option", { name: /Codex model/ })).not.toBeInTheDocument();
});

it("keeps click-to-switch when hover selection is turned off", async () => {
  __setClientSettingsForTests({
    ...DEFAULT_CLIENT_SETTINGS,
    modelPickerSelectProviderOnHover: false,
  });
  await using _screen = await render(<Picker />);
  await openPickerAndHoverClaude();
  await expect.element(page.getByRole("option", { name: /Codex model/ })).toBeVisible();
  await expect.element(page.getByRole("option", { name: /Claude model/ })).not.toBeInTheDocument();
});
