import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { getAuthSession } from "@/lib/auth";
import { sanitizeNextPath } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in or create a Slateline account.",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

async function LoginGate({ searchParams }: LoginPageProps) {
  await connection();
  const [{ userId }, resolved] = await Promise.all([
    getAuthSession(),
    searchParams,
  ]);

  if (userId) {
    const rawNext = Array.isArray(resolved.next)
      ? resolved.next[0]
      : resolved.next;
    const safeNext = sanitizeNextPath(rawNext, "/");
    const target =
      safeNext === "/login" ||
      safeNext.startsWith("/login?") ||
      safeNext.startsWith("/login/")
        ? "/"
        : safeNext;
    redirect(target);
  }

  return <LoginForm />;
}

function LoginFormFallback() {
  return (
    <div
      className="mx-auto h-96 w-full max-w-md rounded-2xl border border-border bg-surface p-8"
      aria-label="Loading sign-in form"
      aria-busy="true"
    />
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <div className="py-4 sm:py-8">
      <Suspense fallback={<LoginFormFallback />}>
        <LoginGate searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
