export function refetchOnMountWhilePending(pending: boolean | undefined): "always" | false {
  return pending === true ? "always" : false;
}
