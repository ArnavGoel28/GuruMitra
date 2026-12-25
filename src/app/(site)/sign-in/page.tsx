import { AuthForm } from "@/components/auth-form";
import { SmallPage } from "@/components/small-page";
import { googleEnabled } from "@/server/auth";

export const metadata = { title: "Sign in" };
export default function SignIn() { return <SmallPage art="welcome"><AuthForm mode="in" google={googleEnabled} /></SmallPage>; }
