import { SignOut } from "@/components/account";
import { SmallPage } from "@/components/small-page";

export const metadata = { title: "Account paused" };
export default function Suspended() {
  return <SmallPage><h1>Your account is paused</h1><p>The person who runs this site has paused your account. Your work is still saved. Contact them to have it restored.</p><SignOut /></SmallPage>;
}
