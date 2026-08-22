"use client";

import { useActionState } from "react";
import { Suspense } from "react";
import { signUp, type AuthActionState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { SmoothLink } from "@/components/transitions/SmoothLink";

const initialState: AuthActionState = { error: null };

function SignUpFormInner() {
  const [state, formAction, pending] = useActionState(signUp, initialState);

  return (
    <div>
      <h1 className="text-2xl font-bold">Create your account</h1>
      <p className="mt-1.5 text-sm text-muted">
        Join Crease and start building your cricket profile.
      </p>

      <div className="mt-6">
        <GoogleSignInButton label="Sign up with Google" />
      </div>

      <div className="my-6 flex items-center gap-3 text-xs text-muted">
        <div className="h-px flex-1 bg-border" />
        OR
        <div className="h-px flex-1 bg-border" />
      </div>

      <form action={formAction} className="space-y-4">
        <div>
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" name="fullName" required autoComplete="name" />
        </div>
        <div>
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            name="username"
            required
            maxLength={32}
            pattern="[a-z0-9_]+"
            placeholder="e.g. arjun_reddy"
            autoComplete="username"
          />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
          />
        </div>

        {state.error && <p className="text-sm text-red-400">{state.error}</p>}

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Creating account…" : "Sign Up with email"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <SmoothLink href="/login" className="font-medium text-lime-dim hover:underline">
          Log in
        </SmoothLink>
      </p>
    </div>
  );
}

export function SignUpForm() {
  return (
    <Suspense fallback={<div className="text-sm text-muted">Loading…</div>}>
      <SignUpFormInner />
    </Suspense>
  );
}
