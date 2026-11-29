import { listeningRow, listeningRowHeader, signInStatus } from "../styles";
import type { SignInAccountRowProps } from "../types";

export function SignInAccountRow({ name, status, mark, children }: SignInAccountRowProps) {
  return (
    <div className={listeningRow()}>
      <div className={listeningRowHeader()}>
        {mark}
        <div className="min-w-0 flex-1">
          <p className="text-fg text-sm font-medium">{name}</p>
          <p className={signInStatus()}>{status}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
