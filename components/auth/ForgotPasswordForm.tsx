"use client";

import { useActionState } from "react";
import { requestPasswordReset, type AuthActionState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { SmoothLink } from "@/components/transitions/SmoothLink";

const initialState: AuthActionState = { error: null };

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, initialState);

  return (
    <div>
      <h1 className="text-2xl font-bold">Reset your password</h1>
      <p className="mt-1.5 text-sm text-muted">
        Enter your email and we&apos;ll send you a reset link.
      </p>

      {state.success ? (
        <p className="mt-6 rounded-xl border border-lime/30 bg-lime/10 p-4 text-sm text-lime-dim">
          {state.success}
        </p>
      ) : (
        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>

          {state.error && <p className="text-sm text-red-400">{state.error}</p>}

          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Sending…" : "Send Reset Link"}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        <SmoothLink href="/login" className="font-medium text-lime-dim hover:underline">
          Back to log in
        </SmoothLink>
      </p>
    </div>
  );
}
