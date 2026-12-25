import { AuthForm } from "@/components/auth-form";
import { SmallPage } from "@/components/small-page";

export const metadata = { title: "Choose a new password" };
export default function ResetPassword() { return <SmallPage art="welcome"><AuthForm mode="reset" /></SmallPage>; }
