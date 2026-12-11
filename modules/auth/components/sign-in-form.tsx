import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { GitHubAuth } from "./github.auth";
import { PasswordAuth } from "./password.auth";

export function SignInForm({ error }: { error?: string }) {
  let errorMessage = "Sign-in could not be completed. Please try again.";
  if (error === "account_not_linked" || error === "unable_to_link_account") {
    errorMessage = "Use your original sign-in provider and make sure both accounts have the same verified email before trying again.";
  } else if (error === "access_denied") {
    errorMessage = "Sign-in was cancelled. Choose a provider to try again.";
  } else if (error === "email_not_found") {
    errorMessage = "Your provider did not share an email. Add a verified email to that account and try again.";
  }
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <CardDescription>Use your email and password or continue with GitHub.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-10 pb-5 pt-4">
        {error && <p role="alert" className="text-center text-sm text-destructive">{errorMessage}</p>}
        <PasswordAuth />
        <p className="text-center text-xs text-muted-foreground">or continue with</p>
        <GitHubAuth />
      </CardContent>
    </Card>
  );
}
