import { createContext } from "react";

import type { DialogState } from "./types";

export const DialogCloseShownContext = createContext(false);

export const DialogStateContext = createContext<DialogState>({ open: false, modal: true });
