"use client";

import {
  ArrowLeftIcon,
  CaretRightIcon,
  CheckIcon,
  GithubLogoIcon,
  XIcon,
  XLogoIcon,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Variants } from "motion/react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { GlitchButton } from "@/components/evil-buttons/glitch-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/lib/seo";
import { cn } from "@/lib/utils";

const PROMPT_DELAY_MS = 15_000;
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;
const DISMISSED_KEY = "evil-buttons:subscribe-prompt-dismissed";
const SOURCE = "evil-buttons";
const UTM = "?utm_source=evilbuttons.com";
const LATEST_ISSUE_URL = `https://www.shadcnweekly.com/issue/latest${UTM}`;
const X_SHADCN_LABS_URL = `https://x.com/shadcnlabs${UTM}`;

type Status = "idle" | "loading" | "success" | "error";
type View = "main" | "weekly";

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

/** Posts to `/api/subscribe`, which forwards to the central Shadcn Weekly API. */
const subscribeToShadcnWeekly = async (input: {
  email: string;
  page: string;
  website: string;
}) => {
  try {
    const response = await fetch("/api/subscribe", {
      body: JSON.stringify({ ...input, source: SOURCE }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    const result = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    return {
      message: result?.message ?? "Something went wrong. Please try again.",
      ok: response.ok,
    };
  } catch {
    return { message: "Network error. Please try again.", ok: false };
  }
};

/** Shadcn Weekly's app icon: the newsletter's mark on its brand blue. */
const ShadcnWeeklyAppIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 512 512"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="shadcn-weekly-app-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#41a4ff" />
        <stop offset="1" stopColor="#0082fb" />
      </linearGradient>
    </defs>
    <rect width="512" height="512" fill="url(#shadcn-weekly-app-bg)" rx="128" />
    <g
      transform="translate(256 256) scale(0.95) translate(-168 -124)"
      stroke="#fff"
      strokeWidth="32"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M0 128 80 208" />
      <path d="M16 40 168 192 320 40" />
      <path d="M336 128 256 208" />
    </g>
  </svg>
);

/** Shadcn Weekly's brand blue, from its app icon. */
const weeklyCta =
  "border-0 bg-linear-to-b from-[#41a4ff] to-[#0082fb] text-white shadow-sm hover:brightness-110 focus-visible:ring-[#0082fb]/40";

const cornerButton =
  "text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:ring-ring absolute top-3 z-10 grid size-8 place-items-center rounded-full transition-colors outline-none focus-visible:ring-2";

/** Strong ease-out: starts fast, so the interface answers immediately. */
const easeOut = [0.23, 1, 0.32, 1] as const;

/*
 * The confirmation replaces the form (and its focused Subscribe button), so it
 * takes focus itself whenever it appears: screen readers announce it and the
 * next Tab reaches "Read the latest issue". A stable function, so React calls
 * it on mount only, not on every render.
 */
const focusOnMount = (node: HTMLElement | null) => {
  node?.focus({ preventScroll: true });
};

/*
 * How the views swap: clicks slide in the direction of travel, reduced motion
 * only fades, and keyboard (Escape, Enter/Space) swaps instantly. Movement is
 * a transform, so it runs on the compositor, and a 2px blur blends the
 * overlapping views into one motion. Exits are faster than entries.
 */
type ViewMode = "slide" | "fade" | "instant";
interface ViewCustom {
  direction: number;
  mode: ViewMode;
}

const viewVariants: Variants = {
  center: ({ mode }: ViewCustom) => ({
    filter: "blur(0px)",
    opacity: 1,
    transform: "translateX(0px)",
    transition:
      mode === "slide"
        ? { duration: 0.28, ease: easeOut }
        : { duration: mode === "fade" ? 0.15 : 0 },
  }),
  enter: ({ direction, mode }: ViewCustom) =>
    mode === "slide"
      ? {
          filter: "blur(2px)",
          opacity: 0,
          transform: `translateX(${direction * 40}px)`,
        }
      : { filter: "blur(0px)", opacity: 0, transform: "translateX(0px)" },
  exit: ({ direction, mode }: ViewCustom) =>
    mode === "slide"
      ? {
          filter: "blur(2px)",
          opacity: 0,
          transform: `translateX(${direction * -40}px)`,
          transition: { duration: 0.15, ease: easeOut },
        }
      : { opacity: 0, transition: { duration: mode === "fade" ? 0.1 : 0 } },
};

/**
 * Site-wide, non-modal "Liking Evil Buttons so far?" prompt. It slides in after a
 * short delay. The main view puts the project first (star the repo, follow
 * Shadcn Labs on X) with a Shadcn Weekly card below; the card moves the whole
 * prompt to a signup view, and back returns. Only the close button or Escape
 * on the main view dismisses it, which hides it for a week.
 */
export const SubscribePrompt = () => {
  const reduceMotion = useReducedMotion();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("main");
  const [direction, setDirection] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>("slide");
  /* going back returns focus to the card that opened the signup */
  const [weeklyCard, setWeeklyCard] = useState<HTMLButtonElement | null>(null);
  const returnFocus = useRef(false);
  /* the signup view is held at the main view's height, so the card never resizes */
  const [mainView, setMainView] = useState<HTMLDivElement | null>(null);
  const [mainHeight, setMainHeight] = useState<number>();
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

  /* `fromKeyboard`: Escape, or a click whose `detail` is 0 (Enter/Space) */
  const viewModeFor = (fromKeyboard: boolean): ViewMode => {
    if (fromKeyboard) {
      return "instant";
    }
    return reduceMotion ? "fade" : "slide";
  };

  const showWeekly = (fromKeyboard = false) => {
    setDirection(1);
    setViewMode(viewModeFor(fromKeyboard));
    setView("weekly");
  };

  const showMain = (fromKeyboard = false) => {
    setDirection(-1);
    setViewMode(viewModeFor(fromKeyboard));
    returnFocus.current = true;
    setView("main");
    if (status === "error") {
      setStatus("idle");
      setMessage("");
    }
  };

  useEffect(() => {
    if (weeklyCard && returnFocus.current) {
      returnFocus.current = false;
      weeklyCard.focus({ preventScroll: true });
    }
  }, [weeklyCard]);

  useEffect(() => {
    if (!mainView) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setMainHeight(entry.borderBoxSize[0]?.blockSize);
      }
    });
    observer.observe(mainView);
    return () => observer.disconnect();
  }, [mainView]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }
      if (view === "weekly") {
        showMain(true);
      } else {
        dismiss();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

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

    const result = await subscribeToShadcnWeekly({
      email: value,
      page: pathname,
      website,
    });

    if (!result.ok) {
      setStatus("error");
      setMessage(result.message);
      return;
    }

    setStatus("success");
    setMessage(result.message);
    setEmail("");
    rememberDismissal();
  };

  const main = (
    <div ref={setMainView} className="flex flex-col gap-3 p-4">
      <Image
        src="/logo.png"
        alt=""
        aria-hidden="true"
        width={288}
        height={192}
        className="h-auto w-7"
      />

      <div className="flex flex-col gap-1">
        <h2
          id="subscribe-prompt-title"
          className="font-pixel-display text-xl leading-tight tracking-tight text-balance"
        >
          Liking Evil Buttons so far?
        </h2>
        <p
          id="subscribe-prompt-description"
          className="text-muted-foreground text-sm text-pretty"
        >
          Star the repo and follow Shadcn Labs on X for new components and
          releases.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button asChild className="justify-center">
          <a
            href={`${siteConfig.github}${UTM}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Star Evil Buttons on GitHub"
          >
            <GithubLogoIcon aria-hidden="true" className="size-4" />
            Star
          </a>
        </Button>
        <Button asChild variant="outline" className="justify-center">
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
      </div>

      <button
        ref={setWeeklyCard}
        type="button"
        onClick={(event) => showWeekly(event.detail === 0)}
        className={cn(
          weeklyCta,
          "flex w-full items-center gap-3 rounded-xl p-1.5 pr-2.5 text-left transition-[filter,scale] duration-150 ease-out outline-none focus-visible:ring-[3px] active:scale-[0.97]"
        )}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/15">
          <ShadcnWeeklyAppIcon className="size-6 rounded-md ring-1 ring-white/30" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[15px] leading-tight font-semibold">
            Get Shadcn Weekly
          </span>
          <span className="text-[13px] leading-snug text-white/80">
            The best of shadcn, every Monday
          </span>
        </span>
        <CaretRightIcon aria-hidden="true" className="size-4 shrink-0" />
      </button>
    </div>
  );

  const weekly = (
    <div className="flex flex-col gap-3 p-4" style={{ minHeight: mainHeight }}>
      <div className="flex h-6 items-center justify-center gap-2">
        <ShadcnWeeklyAppIcon className="size-5 shrink-0" />
        <span className="text-muted-foreground font-mono text-[11px] tracking-widest uppercase">
          Shadcn Weekly
        </span>
      </div>

      {status === "success" ? (
        /* the confirmation takes over the view, centred in the space the form used */
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <span className="grid size-10 place-items-center rounded-full bg-[#0082fb]/10 text-[#0082fb]">
            <CheckIcon aria-hidden="true" className="size-5" weight="bold" />
          </span>
          <output className="flex flex-col gap-1">
            <h2
              ref={focusOnMount}
              id="subscribe-prompt-title"
              tabIndex={-1}
              className="font-pixel-display text-xl leading-tight tracking-tight text-balance outline-none"
            >
              Thanks for subscribing!
            </h2>
            <span
              id="subscribe-prompt-description"
              className="text-muted-foreground text-sm text-balance"
            >
              We&apos;ve sent you an email to{" "}
              <strong className="text-foreground font-medium">
                confirm your address
              </strong>
              . If you don&apos;t see it, check your spam.
            </span>
          </output>
          <Button asChild variant="outline" className="w-full">
            <a
              href={LATEST_ISSUE_URL}
              target="_blank"
              rel="noreferrer"
            >
              Read the latest issue
            </a>
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1">
            <h2
              id="subscribe-prompt-title"
              className="font-pixel-display text-xl leading-tight tracking-tight text-balance"
            >
              The best of shadcn, every Monday
            </h2>
            <p
              id="subscribe-prompt-description"
              className="text-muted-foreground text-sm text-pretty"
            >
              News, tutorials and tools from the ecosystem. See the{" "}
              <a
                href={LATEST_ISSUE_URL}
                target="_blank"
                rel="noreferrer"
                className="font-medium underline underline-offset-4"
              >
                latest issue
              </a>
              .
            </p>
          </div>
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
            <Input
              type="email"
              name="email"
              required
              maxLength={254}
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              aria-label="Email address for Shadcn Weekly"
              aria-invalid={status === "error"}
              disabled={status === "loading"}
              value={email}
              className="h-9"
              autoFocus
              /* the browser's own validation blocked the submit: outline the field in red too */
              onInvalid={() => {
                setStatus("error");
                setMessage("");
              }}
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
              className="w-full"
            >
              {status === "loading" ? "Subscribing" : "Subscribe"}
            </GlitchButton>
            {/* the central API's message (already subscribed, rate limited) takes the helper's place */}
            {status === "error" && message ? (
              <p
                role="alert"
                className="text-destructive -mt-1 text-center text-xs"
              >
                {message}
              </p>
            ) : (
              <p className="text-muted-foreground -mt-1 text-center text-xs">
                Free, no spam, unsubscribe anytime.
              </p>
            )}
          </form>
        </>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      {open ? (
        <motion.dialog
          open
          aria-labelledby="subscribe-prompt-title"
          aria-describedby="subscribe-prompt-description"
          initial={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, transform: "translateY(24px) scale(0.98)" }
          }
          animate={{
            opacity: 1,
            transform: reduceMotion ? "none" : "translateY(0px) scale(1)",
            transition: reduceMotion
              ? { duration: 0.15 }
              : { duration: 0.35, ease: [0.32, 0.72, 0, 1] },
          }}
          exit={
            reduceMotion
              ? { opacity: 0, transition: { duration: 0.15 } }
              : {
                  opacity: 0,
                  transform: "translateY(16px) scale(0.98)",
                  transition: { duration: 0.2, ease: easeOut },
                }
          }
          className="bg-popover text-popover-foreground fixed right-4 bottom-4 left-auto z-50 m-0 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-x-hidden overflow-y-auto rounded-2xl border p-0 shadow-xl sm:right-6 sm:bottom-6 sm:w-[22rem] sm:max-h-[calc(100dvh-3rem)] print:hidden"
        >
          {view === "weekly" ? (
            <button
              type="button"
              aria-label="Back"
              onClick={(event) => showMain(event.detail === 0)}
              className={cn(cornerButton, "left-3")}
            >
              <ArrowLeftIcon aria-hidden="true" className="size-4" />
            </button>
          ) : null}
          <button
            type="button"
            aria-label="Dismiss"
            onClick={dismiss}
            className={cn(cornerButton, "right-3")}
          >
            <XIcon aria-hidden="true" className="size-4" />
          </button>

          <div className="relative overflow-hidden">
            <AnimatePresence
              initial={false}
              mode="popLayout"
              custom={{ direction, mode: viewMode }}
            >
              <motion.div
                key={view}
                custom={{ direction, mode: viewMode }}
                variants={viewVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                {view === "main" ? main : weekly}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.dialog>
      ) : null}
    </AnimatePresence>
  );
};
