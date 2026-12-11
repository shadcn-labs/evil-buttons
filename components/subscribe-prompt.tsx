"use client";

import {
  ArrowUpRightIcon,
  CheckIcon,
  GithubLogoIcon,
  XIcon,
  XLogoIcon,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { GlitchButton } from "@/components/evil-buttons/glitch-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/lib/seo";

const PROMPT_DELAY_MS = 15_000;
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;
const DISMISSED_KEY = "evil-buttons:subscribe-prompt-dismissed";
const SOURCE = "evil-buttons";
const UTM = "?utm_source=evilbuttons.com";
const LATEST_ISSUE_URL = `https://www.shadcnweekly.com/issue/latest${UTM}`;
const X_SHADCN_LABS_URL = `https://x.com/shadcnlabs${UTM}`;

type Status = "idle" | "loading" | "success" | "error";

const wasRecentlyDismissed = () => {
  try {
    const at = Number(localStorage.getItem(DISMISSED_KEY));
    return at > 0 && Date.now() - at < DISMISS_MS;
  } catch {
    return false;
  }
};

const rememberDismissal = () => {
  try {
    localStorage.setItem(DISMISSED_KEY, String(Date.now()));
  } catch {
    // Storage can be unavailable; the prompt still closes for this visit.
  }
};

/**
 * Site-wide, non-modal Shadcn Weekly prompt with a glitching Subscribe. It
 * slides in after a short delay; only the close button or Escape dismisses it,
 * which hides it for a week. Subscribing posts to `/api/subscribe`, which
 * forwards to the central Shadcn Weekly API.
 */
export function SubscribePrompt() {
  const reduceMotion = useReducedMotion();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const dismiss = useCallback(() => {
    rememberDismissal();
    setOpen(false);
  }, []);

  useEffect(() => {
    if (wasRecentlyDismissed()) {
      return;
    }

    // Recheck at open time: another tab may have dismissed the prompt while
    // this tab's timer was pending.
    const timer = window.setTimeout(() => {
      if (!wasRecentlyDismissed()) {
        setOpen(true);
      }
    }, PROMPT_DELAY_MS);

    const onStorage = (event: StorageEvent) => {
      if (event.key === DISMISSED_KEY && wasRecentlyDismissed()) {
        setOpen(false);
      }
    };

    window.addEventListener("storage", onStorage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismiss();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismiss, open]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();

    if (!value) {
      setStatus("error");
      setMessage("Enter your email address.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/subscribe", {
        body: JSON.stringify({
          email: value,
          page: pathname,
          source: SOURCE,
          website,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const result = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;
      const text = result?.message ?? "Something went wrong. Please try again.";

      if (!response.ok) {
        setStatus("error");
        setMessage(text);
        return;
      }

      setStatus("success");
      setMessage(text);
      setEmail("");
      rememberDismissal();
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.dialog
          open
          aria-labelledby="subscribe-prompt-title"
          aria-describedby="subscribe-prompt-description"
          initial={
            reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 24 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={
            reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 16 }
          }
          transition={
            reduceMotion
              ? { duration: 0.15 }
              : { damping: 30, stiffness: 380, type: "spring" }
          }
          className="fixed right-4 bottom-4 left-auto z-50 m-0 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] flex-col gap-3 overflow-y-auto rounded-2xl border bg-popover p-4 text-popover-foreground shadow-xl sm:right-6 sm:bottom-6 sm:max-h-[calc(100dvh-3rem)] sm:w-[22rem] print:hidden"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
                Shadcn Weekly
              </span>
              <h2
                id="subscribe-prompt-title"
                className="font-pixel-display text-xl leading-tight tracking-tight text-balance"
              >
                The best of shadcn, every Monday
              </h2>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Dismiss"
              onClick={dismiss}
              className="-mt-1 -mr-1 shrink-0"
            >
              <XIcon aria-hidden="true" className="size-4" />
            </Button>
          </div>

          <p
            id="subscribe-prompt-description"
            className="text-sm text-pretty text-muted-foreground"
          >
            News, tutorials, projects, and tools from the ecosystem. Free, every
            Monday, no spam.
          </p>

          <a
            href={LATEST_ISSUE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Read the latest issue
            <ArrowUpRightIcon aria-hidden="true" className="size-3" />
          </a>

          {status === "success" ? (
            <output className="flex flex-col gap-1 rounded-lg bg-muted/60 p-3">
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <CheckIcon aria-hidden="true" className="size-4 text-primary" />
                Check your inbox
              </span>
              <span className="text-sm text-muted-foreground">{message}</span>
            </output>
          ) : (
            <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
              <div className="flex items-center gap-2">
                <Input
                  type="email"
                  name="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                  aria-label="Email address"
                  aria-invalid={status === "error"}
                  disabled={status === "loading"}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status === "error") {
                      setStatus("idle");
                      setMessage("");
                    }
                  }}
                />
                <GlitchButton
                  type="submit"
                  disabled={status === "loading"}
                  className="shrink-0 px-4"
                >
                  {status === "loading" ? "Joining" : "Subscribe"}
                </GlitchButton>
              </div>
              {status === "error" && message ? (
                <p role="alert" className="text-xs text-destructive">
                  {message}
                </p>
              ) : null}
            </form>
          )}

          <div className="flex gap-2">
            <Button
              asChild
              size="sm"
              variant="outline"
              className="flex-1 justify-center"
            >
              <a
                href={X_SHADCN_LABS_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="Follow Shadcn Labs on X"
              >
                <XLogoIcon aria-hidden="true" className="size-3.5" />
                Follow
              </a>
            </Button>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="flex-1 justify-center"
            >
              <a
                href={`${siteConfig.github}${UTM}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Star Evil Buttons on GitHub"
              >
                <GithubLogoIcon aria-hidden="true" className="size-3.5" />
                Star
              </a>
            </Button>
          </div>
        </motion.dialog>
      ) : null}
    </AnimatePresence>
  );
}
