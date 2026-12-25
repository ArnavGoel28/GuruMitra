import { AuthForm } from "@/components/auth-form";
import { SmallPage } from "@/components/small-page";
import { googleEnabled } from "@/server/auth";

export const metadata = { title: "Create an account" };
export default function SignUp() { return <SmallPage art="welcome"><AuthForm mode="up" google={googleEnabled} /></SmallPage>; }
