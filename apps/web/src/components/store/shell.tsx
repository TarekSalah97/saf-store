import { StoreFooter } from "./footer";
import { StoreHeader } from "./header";

/** Header + page + footer, shared by the shop pages and the home page once the store is open. */
export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StoreHeader />
      <main className="flex-1">{children}</main>
      <StoreFooter />
    </>
  );
}
