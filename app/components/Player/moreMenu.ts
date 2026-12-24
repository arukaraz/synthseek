import type { TFunction } from "i18next";
import {
  EyeOff,
  Info,
  ListMusic,
  Mic2,
  MonitorSpeaker,
  Radio,
  RadioTower,
  Repeat,
  Repeat1,
  Settings2,
  Shuffle,
  Sparkles,
  Star,
  Users,
} from "lucide-react";

import { LIVE_HIDDEN_MENU_ENTRIES, LIVE_LOCKED_MENU_ENTRIES, MODE_MENU_ICON, RESTORE_MODE_ICON } from "./constants";
import type { MoreMenuEntry, MoreMenuGroup, MoreMenuLayout, PlayerActions, PlayerView } from "./types";

function trackEntries(view: PlayerView, actions: PlayerActions, t: TFunction<"player">): MoreMenuEntry[] {
  const queue: MoreMenuEntry[] =
    view.mode === "mini"
      ? []
      : [
          {
            kind: "action",
            key: "queue",
            icon: ListMusic,
            label: t("queue.title"),
            state: {
              text: t("menu.upNext", {
                count: view.queue.upNext.length + view.queue.autoplay.length + view.queue.loop.length,
              }),
              tone: "muted",
            },
            keepOpen: false,
            onSelect: actions.toggleQueue,
          },
        ];
  return [
    ...queue,
    {
      kind: "action",
      key: "lyrics",
      icon: Mic2,
      label: t("controls.lyrics"),
      keepOpen: false,
      onSelect: actions.openLyrics,
    },
    radioEntry(view, actions, t),
    ...ratingEntries(view, actions, t),
    upgradeEntry(view, actions, t),
  ];
}

function ratingEntries(view: PlayerView, actions: PlayerActions, t: TFunction<"player">): MoreMenuEntry[] {
  if (view.mode !== "compact") return [];
  return [
    {
      kind: "rating",
      key: "rating",
      icon: Star,
      label: t("rating.label"),
      title: view.track.title,
      rating: view.rating,
      onRate: actions.setRating,
    },
  ];
}

function radioEntry(view: PlayerView, actions: PlayerActions, t: TFunction<"player">): MoreMenuEntry {
  return {
    kind: "action",
    key: "radio",
    icon: RadioTower,
    label: t("menu.startRadio"),
    disabled: !view.activeDevice.local,
    keepOpen: false,
    onSelect: actions.startRadio,
  };
}

function upgradeEntry(view: PlayerView, actions: PlayerActions, t: TFunction<"player">): MoreMenuEntry {
  return {
    kind: "action",
    key: "upgrade",
    icon: Sparkles,
    label: t("menu.upgrade"),
    disabled: view.upgrading,
    keepOpen: false,
    onSelect: actions.searchBetterQuality,
  };
}

function settingsEntry(actions: PlayerActions, t: TFunction<"player">): MoreMenuEntry {
  return {
    kind: "action",
    key: "settings",
    icon: Settings2,
    label: t("controls.settings"),
    keepOpen: false,
    onSelect: actions.toggleSettings,
  };
}

function soundEntries(
  view: PlayerView,
  actions: PlayerActions,
  t: TFunction<"player">,
  docked: boolean
): MoreMenuEntry[] {
  const settings: MoreMenuEntry[] = view.mode === "mini" ? [] : [settingsEntry(actions, t)];
  const chain: MoreMenuEntry[] = docked
    ? [
        {
          kind: "toggle",
          key: "chain",
          icon: Info,
          label: t("controls.chain"),
          checked: view.chainVisible,
          onToggle: actions.toggleChain,
        },
      ]
    : [];
  return [devicesEntry(view, actions, t), ...settings, ...chain];
}

function devicesEntry(view: PlayerView, actions: PlayerActions, t: TFunction<"player">): MoreMenuEntry {
  return {
    kind: "action",
    key: "devices",
    icon: MonitorSpeaker,
    label: t("controls.devices"),
    state: {
      text: view.activeDevice.local ? t("devices.thisBrowser") : view.activeDevice.name,
      tone: view.activeDevice.local ? "muted" : "remote",
    },
    keepOpen: false,
    onSelect: actions.toggleDevices,
  };
}

function modeEntry(view: PlayerView, actions: PlayerActions, t: TFunction<"player">): MoreMenuEntry {
  return view.mode === "normal"
    ? {
        kind: "action",
        key: "modes",
        icon: MODE_MENU_ICON,
        label: t("controls.modes"),
        keepOpen: false,
        onSelect: actions.toggleModes,
      }
    : {
        kind: "action",
        key: "modes",
        icon: RESTORE_MODE_ICON,
        label: view.mode === "mini" ? t("controls.exitMini") : t("controls.restoreMode"),
        keepOpen: false,
        onSelect: () => actions.selectMode("normal"),
      };
}

function privateSessionEntry(view: PlayerView, actions: PlayerActions, t: TFunction<"player">): MoreMenuEntry {
  return {
    kind: "toggle",
    key: "privateSession",
    icon: EyeOff,
    label: t("privateSession.label"),
    checked: view.privateSession,
    onToggle: actions.togglePrivateSession,
  };
}

function listeningEntry(view: PlayerView, actions: PlayerActions, t: TFunction<"player">): MoreMenuEntry {
  const live = view.listening.live.length;
  return {
    kind: "action",
    key: "listening",
    icon: Users,
    label: t("listening.title"),
    state: {
      text: live > 0 ? t("listening.live", { count: live }) : t("listening.nobody"),
      tone: live > 0 ? "friends" : "muted",
    },
    keepOpen: false,
    onSelect: actions.toggleRoom,
  };
}

function scrobblingEntry(view: PlayerView, actions: PlayerActions, t: TFunction<"player">): MoreMenuEntry {
  const scrobbleState = {
    text:
      view.scrobbleLock === null
        ? t(`menu.scrobblingState.${view.scrobble}`)
        : t(`menu.scrobblingLocked.${view.scrobbleLock}`),
    tone: view.scrobble,
  };
  return view.scrobbleActionable
    ? {
        kind: "toggle",
        key: "scrobbling",
        icon: Radio,
        label: t("menu.scrobbling"),
        state: scrobbleState,
        checked: view.scrobble !== "off",
        onToggle: actions.toggleScrobbling,
      }
    : {
        kind: "action",
        key: "scrobbling",
        icon: Radio,
        label: t("menu.scrobbling"),
        state: scrobbleState,
        disabled: true,
        keepOpen: false,
        onSelect: actions.toggleScrobbling,
      };
}

function sessionEntries(
  view: PlayerView,
  actions: PlayerActions,
  t: TFunction<"player">,
  docked: boolean
): MoreMenuEntry[] {
  const scrobbling = scrobblingEntry(view, actions, t);
  const privateSession = privateSessionEntry(view, actions, t);
  const listening = listeningEntry(view, actions, t);
  return docked
    ? [scrobbling, privateSession, listening, modeEntry(view, actions, t)]
    : [scrobbling, privateSession, listening];
}

function liveGroups(groups: MoreMenuGroup[], t: TFunction<"player">): MoreMenuGroup[] {
  return groups
    .map((group) => ({
      ...group,
      entries: group.entries.flatMap((entry): MoreMenuEntry[] => {
        if (LIVE_HIDDEN_MENU_ENTRIES.has(entry.key)) {
          return [];
        }
        if (!LIVE_LOCKED_MENU_ENTRIES.has(entry.key)) {
          return [entry];
        }
        return [
          {
            kind: "action",
            key: entry.key,
            icon: entry.icon,
            label: entry.label,
            state: { text: entry.key === "lyrics" ? t("live.noLyrics") : t("live.unavailable"), tone: "muted" },
            disabled: true,
            keepOpen: false,
            onSelect: () => undefined,
          },
        ];
      }),
    }))
    .filter((group) => group.entries.length > 0);
}

export function moreMenuGroups(
  view: PlayerView,
  actions: PlayerActions,
  t: TFunction<"player">,
  docked: boolean,
  layout: MoreMenuLayout = "narrow"
): MoreMenuGroup[] {
  const groups = trackMoreMenuGroups(view, actions, t, docked, layout);
  return view.live === null ? groups : liveGroups(groups, t);
}

function trackMoreMenuGroups(
  view: PlayerView,
  actions: PlayerActions,
  t: TFunction<"player">,
  docked: boolean,
  layout: MoreMenuLayout
): MoreMenuGroup[] {
  if (layout === "stage") {
    return [
      { key: "track", label: null, entries: [radioEntry(view, actions, t), upgradeEntry(view, actions, t)] },
      {
        key: "session",
        label: null,
        entries: [privateSessionEntry(view, actions, t), scrobblingEntry(view, actions, t)],
      },
      {
        key: "sound",
        label: null,
        entries: [settingsEntry(actions, t), devicesEntry(view, actions, t), listeningEntry(view, actions, t)],
      },
    ];
  }
  if (layout === "wide") {
    return [
      {
        key: "session",
        label: null,
        entries: [
          devicesEntry(view, actions, t),
          modeEntry(view, actions, t),
          privateSessionEntry(view, actions, t),
          listeningEntry(view, actions, t),
        ],
      },
    ];
  }
  return [
    {
      key: "playback",
      label: t("menu.playback"),
      entries: [
        {
          kind: "toggle",
          key: "shuffle",
          icon: Shuffle,
          label: t("controls.shuffle"),
          checked: view.shuffle,
          onToggle: actions.toggleShuffle,
        },
        {
          kind: "action",
          key: "repeat",
          icon: view.repeat === "one" ? Repeat1 : Repeat,
          label: t("menu.repeat"),
          state: { text: t(`menu.repeatState.${view.repeat}`), tone: view.repeat === "off" ? "muted" : "on" },
          keepOpen: true,
          onSelect: actions.cycleRepeat,
        },
      ],
    },
    { key: "track", label: t("menu.track"), entries: trackEntries(view, actions, t) },
    { key: "sound", label: t("menu.sound"), entries: soundEntries(view, actions, t, docked) },
    { key: "session", label: null, entries: sessionEntries(view, actions, t, docked) },
  ];
}
