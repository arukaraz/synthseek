import { closeTopLayer, watchCloseRequest } from "@utils/closeWatcher";
import { useEffect } from "react";

export function useCloseWatcher(active: boolean, close?: () => void): void {
  useEffect(() => {
    if (!active) return;
    let release = () => {};
    const arm = () => {
      release = watchCloseRequest(() => {
        closeTopLayer(close);
        arm();
      });
    };
    arm();
    return () => release();
  }, [active, close]);
}
