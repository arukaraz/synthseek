"use client";

import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Checkbox } from "@components/ui/Checkbox";
import { SegmentedControl } from "@components/ui/SegmentedControl";

import { NumberField } from "../NumberField";
import { StepRow } from "../StepRow";
import { compareField, stepText } from "../styles";
import { KEEP_RATING_ANY, KEEP_RATING_CHOICES } from "./constants";
import { keepRatingOf } from "./helpers";
import {
  expireCard,
  expireHelp,
  expireLabel,
  expireRows,
  expireToggle,
  hint,
  line,
  outsideShare,
  stack,
} from "./styles";
import type { SetOutside, SetStepProps } from "./types";

export function SetOutsideStep({ set, grammar, onChange }: SetStepProps) {
  const { t } = useTranslation("widgets");
  const { mode, share, expireWeeks } = set.outside;
  const keepRating = keepRatingOf(set.outside, grammar.limits.keepRatingDefault);
  const { limits } = grammar;
  const noted = KEEP_RATING_CHOICES.find((stars) => stars === keepRating) ?? KEEP_RATING_ANY;
  const update = (patch: Partial<SetOutside>) =>
    onChange((current) => ({ ...current, outside: { ...current.outside, ...patch } }));

  return (
    <StepRow label={t("set.outside")} flush>
      <div className={stack()}>
        <div className={line()}>
          <SegmentedControl
            ariaLabel={t("set.outside")}
            value={mode}
            options={grammar.outsideModes.map((entry) => ({ value: entry, label: t(`set.outsideModes.${entry}`) }))}
            onChange={(next) => update({ mode: next })}
          />
        </div>
        {mode === "library" ? null : (
          <div className={outsideShare()}>
            <div className={line()}>
              <span className={stepText()}>{t("set.upTo")}</span>
              <NumberField
                label={t("set.shareLabel")}
                value={share}
                min={limits.shareMin}
                max={limits.shareMax}
                onChange={(value) => update({ share: value })}
              />
              <span className={stepText()}>{t("set.shareTail")}</span>
            </div>
            <p className={hint()}>{t(mode === "suggest" ? "set.shareSuggestHelp" : "set.shareDownloadHelp")}</p>
          </div>
        )}
        {mode === "download" ? (
          <div className={expireCard()}>
            <label className={expireToggle()}>
              <Checkbox
                checked={expireWeeks !== null}
                onCheckedChange={(checked) =>
                  update({ expireWeeks: checked === true ? limits.expireWeeksDefault : null })
                }
              />
              {t("set.expire")}
            </label>
            {expireWeeks === null ? null : (
              <div className={expireRows()}>
                <span className={expireLabel()}>{t("set.afterLabel")}</span>
                <div className={line()}>
                  <NumberField
                    label={t("set.expireWeeks")}
                    value={expireWeeks}
                    min={1}
                    max={limits.expireWeeksMax}
                    onChange={(value) => update({ expireWeeks: value })}
                  />
                  <span className={stepText()}>{t("set.expireTail")}</span>
                </div>
                <label className={compareField({ className: expireLabel() })}>
                  <Checkbox
                    checked={keepRating !== null}
                    onCheckedChange={(checked) =>
                      update({ keepRating: checked === true ? limits.keepRatingDefault : null })
                    }
                  />
                  {t("set.keptIfRated")}
                </label>
                <div className={line()}>
                  {keepRating === null ? (
                    <span className={hint()}>{t("set.ratingKeepsNone")}</span>
                  ) : (
                    <>
                      <SegmentedControl
                        ariaLabel={t("set.keepRatingGroup")}
                        value={String(keepRating)}
                        options={KEEP_RATING_CHOICES.map((stars) => ({
                          value: String(stars),
                          label: stars === KEEP_RATING_ANY ? t("set.keepAny") : t(`set.keepLabels.${stars}`),
                          spokenLabel:
                            stars === KEEP_RATING_ANY ? t("set.keepAnySpoken") : t(`set.keepSpoken.${stars}`),
                          ...(stars === KEEP_RATING_ANY ? {} : { icon: Star, filledIcon: true }),
                        }))}
                        onChange={(next) => update({ keepRating: Number(next) })}
                      />
                      <span className={hint()}>{t(`set.keepNotes.${noted}`)}</span>
                    </>
                  )}
                </div>
                <p className={expireHelp()}>{t("set.expireHelp")}</p>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </StepRow>
  );
}
