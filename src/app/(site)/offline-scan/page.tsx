import { OfflineScan } from "@/components/offline-scan";
import { SmallPage } from "@/components/small-page";
import { PageHead } from "@/components/ui";

export const metadata = { title: "Offline scanner" };
export default function Page() {
  return <SmallPage wide><PageHead title="Read a board without internet">Works best with clear print in English or Hindi. Photos never leave this device.</PageHead><OfflineScan /></SmallPage>;
}
