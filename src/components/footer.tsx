import { Mail } from "lucide-react";
import Link from "next/link";

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    label: "@slatelinehq",
    href: "https://instagram.com/slatelinehq",
    ariaLabel: "Slateline on Instagram (@slatelinehq)",
    icon: InstagramIcon,
  },
  {
    name: "X",
    label: "@slatelinehq",
    href: "https://x.com/slatelinehq",
    ariaLabel: "Slateline on X (@slatelinehq)",
    icon: XIcon,
  },
  {
    name: "GitHub",
    label: "github.com/slatelinehq",
    href: "https://github.com/slatelinehq",
    ariaLabel: "Slateline on GitHub (github.com/slatelinehq)",
    icon: GitHubIcon,
  },
  {
    name: "Email",
    label: "slatelinehq@gmail.com",
    href: "mailto:slatelinehq@gmail.com",
    ariaLabel: "Email Slateline at slatelinehq@gmail.com",
    icon: Mail,
  },
] as const;

const SECONDARY_LINKS = [
  { href: "/about", label: "About" },
  { href: "/about#data-sources", label: "Data Sources" },
  { href: "/community", label: "Community" },
  { href: "/lists", label: "Lists" },
  { href: "/members", label: "Members" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface pb-20 sm:pb-0">
      <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Slateline site links">
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
              {SECONDARY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-xs font-medium whitespace-nowrap text-foreground/85 transition-colors hover:text-accent sm:min-h-8"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Slateline social accounts" className="shrink-0">
            <ul className="grid grid-cols-1 gap-x-5 gap-y-1 sm:grid-cols-2 lg:flex lg:flex-nowrap lg:items-center">
              {SOCIAL_LINKS.map(({ name, label, href, ariaLabel, icon: Icon }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={ariaLabel}
                    className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-muted transition-colors hover:text-foreground sm:min-h-8"
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="space-y-1.5 rounded-xl border border-border bg-background px-4 py-3 text-xs leading-relaxed text-muted">
          <p className="font-semibold text-foreground">
            More restaurants, menus &amp; cities coming soon.
          </p>
          <p>
            Missing a favourite local spot or street stall?{" "}
            <Link
              href="/explore"
              className="font-medium text-accent underline underline-offset-2 hover:opacity-85"
            >
              Search live on OpenStreetMap
            </Link>{" "}
            or{" "}
            <Link
              href="/log"
              className="font-medium text-accent underline underline-offset-2 hover:opacity-85"
            >
              add it in seconds while logging
            </Link>
            .
          </p>
        </div>

        <div className="space-y-1.5 border-t border-border pt-5 text-xs leading-relaxed text-muted">
          <p>© 2026 Slateline. Made by food lovers in India.</p>
          <p>
            Map tiles &amp; place search data from{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline underline-offset-2 hover:text-accent"
            >
              OpenStreetMap
            </a>{" "}
            (ODbL) &amp;{" "}
            <a
              href="https://photon.komoot.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline underline-offset-2 hover:text-accent"
            >
              Photon by Komoot
            </a>
            . Starter city menus curated for Slateline; dish ratings, reviews,
            and menu updates are contributed by the community.
          </p>
        </div>
      </div>
    </footer>
  );
}
