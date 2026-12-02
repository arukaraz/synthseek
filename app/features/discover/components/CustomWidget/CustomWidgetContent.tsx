"use client";

import { useId, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { WidgetFrame } from "@components/WidgetFrame";
import { useDiscardArtists, useResetDiscardedArtists } from "@hooks/api/mutations/widgets/useArtistDiscards";

import { useWidgetControls } from "../../hooks/useWidgetControls";
import { BLOCK_COMPONENTS, FRAMELESS_BLOCKS, NO_DISCARDS } from "./constants";
import { DiscardControls } from "./DiscardControls";
import { FollowEmptyNote } from "./FollowEmptyNote";
import {
  customWidgetNote,
  discardStateOf,
  isFollowFeedEmpty,
  relatedSubtitleOf,
  setHiddenNote,
  setStatusOf,
  shownDiscardIds,
  viewIsEmpty,
  widgetIconOf,
  widgetViewOf,
  withDiscarding,
  withListOpening,
} from "./helpers";
import { SettingsLinkNote } from "./SettingsLinkNote";
import { framelessBlock, setHiddenLine } from "./styles";
import type { CustomWidgetContentProps } from "./types";

export function CustomWidgetContent({
  widget,
  size,
  result,
  isLoading,
  isError,
  onOpenList,
  title = widget.meta.name,
  info,
  discards = false,
  dataInput = null,
}: CustomWidgetContentProps) {
  const { t } = useTranslation("discover");
  const titleId = useId();
  const discardArtists = useDiscardArtists(dataInput);
  const resetDiscards = useResetDiscardedArtists(dataInput);
  const busy = discardArtists.isPending || resetDiscards.isPending;
  const discard = discards ? discardStateOf(result) : null;
  const canDiscard = discard !== null;
  const { mutate: mutateDiscard } = discardArtists;
  const pendingDiscards = (discardArtists.isPending ? discardArtists.variables?.ids : undefined) ?? NO_DISCARDS;
  const onDiscard = useMemo(
    () =>
      canDiscard
        ? (ids: readonly string[]) => {
            if (!busy && ids.length > 0) mutateDiscard({ ids: [...ids] });
          }
        : null,
    [canDiscard, busy, mutateDiscard]
  );
  const itemActions = useWidgetControls(widget.view.action);
  const controls = useMemo(
    () => withDiscarding(withListOpening(itemActions, onOpenList), onDiscard, pendingDiscards),
    [itemActions, onOpenList, onDiscard, pendingDiscards]
  );
  const Block = BLOCK_COMPONENTS[widget.view.block];
  const view = useMemo(() => widgetViewOf(result, widget.view.bind), [result, widget.view.bind]);
  const empty = viewIsEmpty(view);
  const noted = customWidgetNote({ result, isError, empty });
  const plainNote = noted === null || typeof noted === "string" ? noted : <SettingsLinkNote {...noted} />;
  const note = isFollowFeedEmpty(result, empty, isError) ? <FollowEmptyNote /> : plainNote;
  const icon = widgetIconOf(widget.meta.icon);
  const blockProps = {
    ...view,
    size,
    accent: widget.meta.accent,
    controls,
    heading: { name: title, description: widget.meta.description, icon },
  };

  const hidden = setHiddenNote(result);
  const framed = result?.type === "playlists";

  if (FRAMELESS_BLOCKS.has(widget.view.block) && !isLoading && note === null && !framed) {
    return (
      <div className={framelessBlock()}>
        <Block {...blockProps} />
      </div>
    );
  }

  return (
    <WidgetFrame
      icon={icon}
      title={title}
      subtitle={setStatusOf(result) ?? (widget.meta.description || (relatedSubtitleOf(widget.query) ?? ""))}
      info={info ?? t("customWidget.info")}
      titleId={titleId}
      loading={isLoading}
      note={note}
      aside={
        discard && onDiscard ? (
          <DiscardControls
            name={title}
            shown={shownDiscardIds(widget.view.block, view.items, size)}
            discarded={discard.discarded}
            busy={busy}
            compact={size === "S"}
            onDiscard={onDiscard}
            onReset={() => resetDiscards.mutate()}
          />
        ) : undefined
      }
    >
      <Block {...blockProps} />
      {hidden ? <p className={setHiddenLine()}>{hidden}</p> : null}
    </WidgetFrame>
  );
}
