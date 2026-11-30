<script lang="ts">
  import { onMount } from 'svelte';
  import { modules } from '../core/registry';
  import { consumePendingTab } from '../core/session';

  let active = $state(modules[0]?.id ?? '');
  const activeModule = $derived(modules.find((m) => m.id === active));

  // commandName -> the key the user actually bound (chrome://extensions/shortcuts);
  // an unbound command has an empty shortcut and gets no hint.
  let keys: Record<string, string> = $state({});
  // moduleId -> unread count on its tab; opening the tab clears it.
  let counts: Record<string, number> = $state({});
  const opened = new Set<string>();

  function open(id: string): void {
    active = id;
    opened.add(id);
    counts[id] = 0;
  }

  onMount(() => {
    for (const mod of modules) {
      mod
        .unread?.()
        .then((n) => {
          // A late answer must not bring back a count the user already cleared.
          if (!opened.has(mod.id)) counts[mod.id] = n;
        })
        .catch((err) => console.error(`[omni/popup] ${mod.id} unread count failed:`, err));
    }
  });

  onMount(async () => {
    try {
      const cmds = await chrome.commands.getAll();
      keys = Object.fromEntries(
        cmds.filter((c) => c.name && c.shortcut).map((c) => [c.name, c.shortcut]),
      );
    } catch (err) {
      console.error('[omni/popup] reading shortcuts failed:', err);
    }
  });

  onMount(async () => {
    const pending = await consumePendingTab();
    if (pending && modules.some((m) => m.id === pending)) {
      open(pending);
    }
  });
</script>

<nav class="tabs">
  {#each modules as mod (mod.id)}
    {@const key = mod.shortcut && keys[mod.shortcut.commandName]}
    <button
      class:active={mod.id === active}
      onclick={() => open(mod.id)}
      title={key ? `${mod.shortcut?.description} (${key})` : undefined}
    >
      <span class="icon">{mod.icon}</span>
      <span class="label"
        >{mod.label}{#if counts[mod.id]}<span class="count">{counts[mod.id]}</span>{/if}</span
      >
      {#if key}<kbd>{key}</kbd>{/if}
    </button>
  {/each}
</nav>

<section class="panel">
  {#if activeModule}
    {#await activeModule.Popup() then { default: Component }}
      <Component />
    {:catch err}
      <p role="alert">Failed to load {activeModule.label}: {err}</p>
    {/await}
  {/if}
</section>

<style>
  .tabs { display: flex; border-bottom: 1px solid #2a2a30; }
  .tabs button {
    flex: 1; padding: 10px 4px; background: transparent; border: none;
    color: #ccc; cursor: pointer; font-size: 12px; border-bottom: 2px solid transparent;
  }
  .tabs button.active { color: #fff; border-bottom-color: #e4205f; }
  .tabs button:focus-visible { outline: 2px solid #e4205f; outline-offset: -2px; }
  .tabs .icon { display: block; font-size: 16px; }
  .tabs .count {
    margin-left: 4px; padding: 0 5px; border-radius: 8px;
    background: #e4205f; color: #fff; font-size: 10px; font-weight: 600;
  }
  .tabs kbd {
    display: block; margin-top: 2px; font: 9px/1.2 system-ui, sans-serif;
    opacity: 0.55; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .panel { min-height: 240px; }
</style>
