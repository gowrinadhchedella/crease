"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn, type AuthActionState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { SmoothLink } from "@/components/transitions/SmoothLink";

const initialState: AuthActionState = { error: null };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const oauthError = searchParams.get("error");

  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="mt-1.5 text-sm text-muted">Log in to find players and matches near you.</p>

      <div className="mt-6">
        <GoogleSignInButton label="Log in with Google" />
      </div>

      <div className="my-6 flex items-center gap-3 text-xs text-muted">
        <div className="h-px flex-1 bg-border" />
        OR
        <div className="h-px flex-1 bg-border" />
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <SmoothLink href="/forgot-password" className="text-xs text-lime-dim hover:underline">
              Forgot password?
            </SmoothLink>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
        </div>

        {(state.error || oauthError) && (
          <p className="text-sm text-red-400">
            {state.error ||
              (oauthError === "auth_callback_failed"
                ? "Google sign-in failed. Try again or use email."
                : "Could not complete sign-in.")}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Logging in…" : "Log In with email"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New to Crease?{" "}
        <SmoothLink href="/sign-up" className="font-medium text-lime-dim hover:underline">
          Create an account
        </SmoothLink>
      </p>
    </div>
  );
}
