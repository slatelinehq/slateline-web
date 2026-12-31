import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in or create a Slateline account.",
};

function LoginFormFallback() {
  return (
    <div
      className="mx-auto h-96 w-full max-w-md rounded-2xl border border-border bg-surface p-8"
      aria-label="Loading sign-in form"
      aria-busy="true"
    />
  );
}

export default function LoginPage() {
  return (
    <div className="py-4 sm:py-8">
      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
