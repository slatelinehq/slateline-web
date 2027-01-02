"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { VegIndicator } from "@/components/veg-indicator";
import { MAJOR_CITIES } from "@/lib/external-places";
import { createClient } from "@/lib/supabase/client";
import { sanitizeNextPath, validateUsername } from "@/lib/validators";

type AuthMode = "signin" | "signup";
type UsernameStatus = "idle" | "checking" | "available" | "taken" | "invalid";

export function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = sanitizeNextPath(searchParams.get("next"), "/");
  const urlError = searchParams.get("error");
  const initialMode: AuthMode =
    searchParams.get("mode") === "signup" ? "signup" : "signin";

  const supabase = useMemo(() => createClient(), []);

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Rich Sign Up fields
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [cityChoice, setCityChoice] = useState<string>("Hyderabad");
  const [customCity, setCustomCity] = useState("");
  const [dietPreference, setDietPreference] = useState<"" | "veg" | "non_veg">(
    ""
  );
  const [bio, setBio] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    urlError ? "Authentication failed. Please try signing in again." : null
  );
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // Live debounced username availability check on Sign Up
  useEffect(() => {
    if (mode !== "signup") return;
    const raw = username.trim().toLowerCase();
    const check = validateUsername(raw);
    if (!raw || check.error) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await supabase
          .from("profiles")
          .select("id")
          .ilike("username", check.value)
          .maybeSingle();
        if (!cancelled) {
          setUsernameStatus(data ? "taken" : "available");
        }
      } catch {
        if (!cancelled) setUsernameStatus("idle");
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [username, mode, supabase]);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage(null);
    setInfoMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }

    if (mode === "signin") {
      setSubmitting(true);
      const safeTarget =
        nextPath === "/login" ||
        nextPath.startsWith("/login?") ||
        nextPath.startsWith("/login/")
          ? "/"
          : nextPath;

      try {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setErrorMessage(error.message);
          setSubmitting(false);
          return;
        }
        window.location.assign(safeTarget);
        return;
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "Could not sign in."
        );
        setSubmitting(false);
      }
      return;
    }

    // Rich Sign Up validations
    const cleanName = fullName.trim();
    if (cleanName.length < 2 || cleanName.length > 60) {
      setErrorMessage("Full name must be between 2 and 60 characters.");
      return;
    }

    const userCheck = validateUsername(username);
    if (userCheck.error) {
      setErrorMessage(userCheck.error);
      return;
    }
    if (usernameStatus === "taken") {
      setErrorMessage(`@${userCheck.value} is already taken. Choose another.`);
      return;
    }

    const resolvedCity =
      cityChoice === "Other" ? customCity.trim() : cityChoice.trim();
    if (!resolvedCity) {
      setErrorMessage("Please choose or enter your city.");
      return;
    }

    if (!dietPreference) {
      setErrorMessage(
        "Please select Vegetarian or Non-Vegetarian so we can personalize your suggestions."
      );
      return;
    }

    const cleanBio = bio.trim();
    if (cleanBio.length > 160) {
      setErrorMessage("Bio must be 160 characters or fewer.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const redirectUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        nextPath
      )}`;

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: cleanName,
            username: userCheck.value,
            city: resolvedCity,
            bio: cleanBio || null,
            diet_preference: dietPreference,
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.session && data.user) {
        // Safe backup update in case an older trigger ran before metadata settled
        await supabase
          .from("profiles")
          .update({
            display_name: cleanName,
            username: userCheck.value,
            city: resolvedCity,
            bio: cleanBio || null,
            diet_preference: dietPreference,
          })
          .eq("id", data.user.id);

        const safeTarget =
          nextPath === "/login" ||
          nextPath.startsWith("/login?") ||
          nextPath.startsWith("/login/")
            ? "/"
            : nextPath;
        window.location.assign(safeTarget);
        return;
      } else {
        setInfoMessage(
          `Account created for @${userCheck.value}. Check ${trimmedEmail} to confirm your email address, then sign in.`
        );
        setSubmitting(false);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not create account."
      );
      setSubmitting(false);
    }
  }

  return (
    <div
      className={`mx-auto w-full space-y-6 rounded-2xl border border-border bg-surface p-6 sm:p-8 ${
        mode === "signup" ? "max-w-lg" : "max-w-md"
      }`}
    >
      <div className="space-y-1.5">
        <div className="mb-1 inline-flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-foreground">
          <Image
            src="/images/brand/logo-mark.png"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 rounded-md object-contain"
          />
          <span>Slateline</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {mode === "signin" ? "Sign in to Slateline" : "Create your account"}
        </h1>
        <p className="text-sm text-muted">
          {mode === "signin"
            ? "Pick up right where you left off in your food diary."
            : "Claim your handle, pick your city, and start logging dishes."}
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Authentication mode"
        className="grid grid-cols-2 rounded-xl border border-border bg-surface-muted p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signin"}
          onClick={() => switchMode("signin")}
          className={`min-h-11 rounded-lg text-sm font-medium transition-colors sm:min-h-9 ${
            mode === "signin"
              ? "bg-surface text-foreground shadow-xs ring-1 ring-border"
              : "text-muted hover:text-foreground"
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => switchMode("signup")}
          className={`min-h-11 rounded-lg text-sm font-medium transition-colors sm:min-h-9 ${
            mode === "signup"
              ? "bg-surface text-foreground shadow-xs ring-1 ring-border"
              : "text-muted hover:text-foreground"
          }`}
        >
          Sign up
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="break-words">{errorMessage}</span>
        </div>
      )}

      {infoMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-success-border bg-success-bg px-3.5 py-3 text-sm text-success"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="break-words">{infoMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {mode === "signup" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="full-name"
                  className="block text-sm font-medium text-foreground"
                >
                  Full Name <span className="text-danger">*</span>
                </label>
                <input
                  id="full-name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={60}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Your full name"
                  className="block min-h-11 w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-username"
                  className="block text-sm font-medium text-foreground"
                >
                  Username <span className="text-danger">*</span>
                </label>
                <div className="flex min-h-11 items-center rounded-xl border border-border-strong bg-background px-3 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
                  <span className="select-none pr-1 text-sm text-muted">@</span>
                  <input
                    id="signup-username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    required
                    minLength={3}
                    maxLength={30}
                    value={username}
                    onChange={(event) => {
                      const next = event.target.value.toLowerCase();
                      setUsername(next);
                      const trimmed = next.trim();
                      if (!trimmed) {
                        setUsernameStatus("idle");
                      } else if (validateUsername(trimmed).error) {
                        setUsernameStatus("invalid");
                      } else {
                        setUsernameStatus("checking");
                      }
                    }}
                    placeholder="your_handle"
                    className="min-h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
                  />
                </div>
                {usernameStatus === "checking" && (
                  <p className="text-xs text-muted">Checking availability...</p>
                )}
                {usernameStatus === "available" && (
                  <p className="text-xs font-medium text-success">
                    @{username.trim()} is available
                  </p>
                )}
                {usernameStatus === "taken" && (
                  <p className="text-xs font-medium text-danger">
                    Username already taken
                  </p>
                )}
                {usernameStatus === "invalid" && (
                  <p className="text-xs text-danger">
                    3–30 chars: lowercase letters, numbers, underscores.
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-city"
                  className="block text-sm font-medium text-foreground"
                >
                  City <span className="text-danger">*</span>
                </label>
                <select
                  id="signup-city"
                  name="city"
                  value={cityChoice}
                  onChange={(event) => setCityChoice(event.target.value)}
                  className="block min-h-11 w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                >
                  {MAJOR_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
              </div>

              {cityChoice === "Other" && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-custom-city"
                    className="block text-sm font-medium text-foreground"
                  >
                    Enter your city <span className="text-danger">*</span>
                  </label>
                  <input
                    id="signup-custom-city"
                    name="custom_city"
                    type="text"
                    required
                    maxLength={60}
                    value={customCity}
                    onChange={(event) => setCustomCity(event.target.value)}
                    placeholder="Visakhapatnam, Kochi..."
                    className="block min-h-11 w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-foreground">
                Food Preference <span className="text-danger">*</span>
              </span>
              <div
                role="group"
                aria-label="Food preference"
                className="grid gap-2.5 sm:grid-cols-2"
              >
                <button
                  type="button"
                  aria-pressed={dietPreference === "veg"}
                  onClick={() => {
                    setDietPreference("veg");
                    setErrorMessage(null);
                  }}
                  className={`flex min-h-14 items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                    dietPreference === "veg"
                      ? "border-herb bg-herb-soft text-herb-soft-fg ring-1 ring-herb/40"
                      : "border-border-strong bg-background text-foreground hover:border-border-strong hover:bg-surface-muted"
                  }`}
                >
                  <span className="mt-1 shrink-0">
                    <VegIndicator isVeg />
                  </span>
                  <span className="min-w-0 space-y-0.5">
                    <span className="block text-sm font-semibold">
                      Vegetarian
                    </span>
                    <span className="block text-[11px] leading-snug opacity-80">
                      Suggest strictly vegetarian dishes &amp; spots
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={dietPreference === "non_veg"}
                  onClick={() => {
                    setDietPreference("non_veg");
                    setErrorMessage(null);
                  }}
                  className={`flex min-h-14 items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                    dietPreference === "non_veg"
                      ? "border-accent bg-accent-soft text-accent-soft-fg ring-1 ring-accent/40"
                      : "border-border-strong bg-background text-foreground hover:border-border-strong hover:bg-surface-muted"
                  }`}
                >
                  <span className="mt-1 shrink-0">
                    <VegIndicator isVeg={false} />
                  </span>
                  <span className="min-w-0 space-y-0.5">
                    <span className="block text-sm font-semibold">
                      Non-Vegetarian
                    </span>
                    <span className="block text-[11px] leading-snug opacity-80">
                      Highlight signature non-veg &amp; all dishes
                    </span>
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="signup-bio"
                className="block text-sm font-medium text-foreground"
              >
                Short Bio{" "}
                <span className="text-xs font-normal text-muted">
                  (optional)
                </span>
              </label>
              <textarea
                id="signup-bio"
                name="bio"
                rows={2}
                maxLength={160}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="Hunting for the best biryani & filter coffee"
                className="block w-full rounded-xl border border-border-strong bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <p className="text-right text-xs text-muted">{bio.length}/160</p>
            </div>
          </>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-foreground"
          >
            Email <span className="text-danger">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="block min-h-11 w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div className={mode === "signup" ? "grid gap-4 sm:grid-cols-2" : ""}>
          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-foreground"
            >
              Password <span className="text-danger">*</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={
                mode === "signin"
                  ? "Enter your password"
                  : "At least 6 characters"
              }
              className="block min-h-11 w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          {mode === "signup" && (
            <div className="space-y-1.5">
              <label
                htmlFor="confirm-password"
                className="block text-sm font-medium text-foreground"
              >
                Confirm Password <span className="text-danger">*</span>
              </label>
              <input
                id="confirm-password"
                name="confirm_password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter password"
                className="block min-h-11 w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting || (mode === "signup" && usernameStatus === "taken")}
          className="btn-primary-gloss btn-tactile inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          {submitting
            ? mode === "signin"
              ? "Signing in…"
              : "Creating account…"
            : mode === "signin"
              ? "Sign in"
              : "Create account"}
        </button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wide text-muted">
          <span className="bg-surface px-2.5">or</span>
        </div>
      </div>

      <button
        type="button"
        disabled
        className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-border bg-surface-muted px-4 text-sm font-medium text-muted opacity-80"
      >
        Continue with Google (Coming soon)
      </button>
    </div>
  );
}
