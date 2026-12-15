"use client";

import { useEffect } from "react";

import { followStatusBarColor } from "./statusBar";

export function ThemeStatusBar() {
  useEffect(() => followStatusBarColor(document), []);
  return null;
}
