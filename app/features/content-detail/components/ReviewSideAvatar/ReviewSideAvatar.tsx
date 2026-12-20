"use client";

import { artworkImage } from "@utils/artworkProxy";
import Image from "next/image";

import { detailInitials } from "../../helpers";
import { reviewAvatar, reviewAvatarImage, reviewAvatarInitials } from "../../styles";
import type { ReviewSideAvatarProps } from "./types";

export function ReviewSideAvatar({ name, image }: ReviewSideAvatarProps) {
  return (
    <span className={reviewAvatar()} aria-hidden>
      {image ? (
        <Image {...artworkImage(image)} alt="" fill sizes="24px" className={reviewAvatarImage()} />
      ) : (
        <span className={reviewAvatarInitials()}>{detailInitials(name)}</span>
      )}
    </span>
  );
}
