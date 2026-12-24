import type { WidgetDraft } from "@hooks/api/queries/widgets/types";

import type { WorkshopContext } from "../WidgetWorkshop/types";

export interface SmartRuleFormProps {
  initial: WidgetDraft;
  note?: string;
  onChange: (draft: WidgetDraft) => void;
}

export interface SmartRuleFieldsProps extends SmartRuleFormProps {
  context: WorkshopContext;
}
