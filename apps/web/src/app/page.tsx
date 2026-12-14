import { Suspense } from "react";
import { ComingSoon } from "@/components/coming-soon";
import { StoreHome } from "@/components/store/home";
import { StoreShell } from "@/components/store/shell";
import { isStoreOpen } from "@/lib/store-status";

/** Coming-soon + waitlist until launch (STORE_OPEN=true), then the shop home page. */
async function Home() {
  if (!(await isStoreOpen())) return <ComingSoon />;
  return (
    <StoreShell>
      <StoreHome />
    </StoreShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <Home />
    </Suspense>
  );
}
