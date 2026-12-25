import { AuthForm } from "@/components/auth-form";
import { SmallPage } from "@/components/small-page";
import { emailEnabled } from "@/server/email";

export const metadata = { title: "Reset your password" };
export default function ForgotPassword() { return <SmallPage art="welcome"><AuthForm mode="forgot" email={emailEnabled} /></SmallPage>; }
