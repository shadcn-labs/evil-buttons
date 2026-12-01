import {
  ArrowUpRightIcon,
  GithubLogoIcon,
  XLogoIcon,
} from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import type { ComponentType } from "react";
import { ShaderBackdrop, TopScrim } from "@/components/landing/shader-backdrop";
import {
  SHADCN_LABS_URL,
  ShadcnLabsLogomark,
  ShadcnLabsLogotype,
} from "@/components/shadcn-labs";

type IconProps = { className?: string };

/** Where the links under the headline go. */
const LINKS: { label: string; href: string; Icon: ComponentType<IconProps> }[] = [
  { label: "@shadcnlabs", href: "https://x.com/shadcnlabs", Icon: XLogoIcon },
  { label: "shadcn-labs.com", href: SHADCN_LABS_URL, Icon: ShadcnLabsLogomark },
  {
    label: "github.com/shadcn-labs",
    href: "https://github.com/shadcn-labs",
    Icon: GithubLogoIcon,
  },
];

/**
 * What Shadcn Labs is made of: Evil Buttons first, then the lab's projects as
 * shadcn-labs.com lists them.
 */
const MEMBERS: { name: string; href: string; blurb: string }[] = [
  { name: "Evil Buttons", href: "/", blurb: "Animated buttons with an evil touch" },
  { name: "Pin UI", href: "https://pinui.xyz", blurb: "Components found on Pinterest" },
  { name: "sensory-ui", href: "https://www.sensory-ui.com", blurb: "A sound layer for UI" },
  { name: "termcn", href: "https://termcn.dev", blurb: "Terminal UI components" },
  { name: "emailcn", href: "https://emailcn.run", blurb: "Email components" },
  { name: "framecn", href: "https://framecn.dev", blurb: "Video components" },
  { name: "ogimagecn", href: "https://ogimagecn.com", blurb: "Open Graph image components" },
  { name: "agentcn", href: "https://agentcn.run", blurb: "shadcn/ui for building agents" },
  { name: "mcpcn", href: "https://mcpcn.dev", blurb: "shadcn/ui for MCP apps" },
  { name: "editorcn", href: "https://editorcn.vercel.app", blurb: "Rich text editor components" },
  { name: "pdfcn", href: "https://pdfcn.dev", blurb: "PDF components" },
  { name: "shadercn", href: "https://shadercn.run", blurb: "Shader components" },
  { name: "startercn", href: "https://startercn.vercel.app", blurb: "A registry starter template" },
  { name: "shadcn-cssinjs", href: "https://shadcn-cssinjs.com", blurb: "shadcn/ui on StyleX" },
  { name: "skills", href: "https://www.skills.sh/shadcn-labs/skills", blurb: "Agent skills" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Evil Buttons × Shadcn Labs: the mark and name, a cross, the lab's logotype. */
function Lockup() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 sm:gap-x-7">
      <span className="flex items-center gap-2.5">
        <Image src="/logo.png" alt="" width={288} height={192} className="h-auto w-10 sm:w-12" />
        <span className="font-pixel-display text-2xl sm:text-3xl">Evil Buttons</span>
      </span>
      <span aria-hidden className="font-pixel-display text-2xl text-brand sm:text-3xl">
        ×
      </span>
      <ShadcnLabsLogotype className="h-5 w-auto text-foreground sm:h-6" />
      <span className="sr-only">Evil Buttons × Shadcn Labs</span>
    </div>
  );
}

/**
 * /shadcn-labs — Evil Buttons joining Shadcn Labs: the joint lockup over the
 * landing's shader, the announcement and its links, then what the lab
 * consists of.
 */
export function ShadcnLabsPage() {
  return (
    <main>
      {/* The landing's inset, rounded frame, shader and all. */}
      <section
        aria-labelledby="labs-title"
        className="relative isolate m-1 flex min-h-[calc(100dvh-4.5rem)] flex-col items-center justify-center overflow-hidden rounded-2xl border border-border px-4 py-16 text-center sm:m-1.5 sm:rounded-3xl"
      >
        <div className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit] landing-bg">
          <ShaderBackdrop />
          <TopScrim />
        </div>

        <Lockup />

        <h1
          id="labs-title"
          className="mt-10 max-w-3xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-6xl"
        >
          <span className="font-pixel-display font-normal text-brand [text-shadow:0_0_24px_color-mix(in_oklch,var(--brand)_45%,transparent)]">
            Evil Buttons
          </span>{" "}
          is now part of Shadcn Labs<span className="text-brand">.</span>
        </h1>

        <p className="mt-5 max-w-xl text-base text-balance text-muted-foreground sm:text-lg">
          At Shadcn Labs, we are committed to building open-source technologies
          that push the limits of the{" "}
          <a
            href="https://github.com/shadcn-ui"
            target="_blank"
            rel="noopener noreferrer"
            className={`rounded-sm text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground ${focusRing}`}
          >
            shadcn/ui
          </a>{" "}
          ecosystem.
        </p>
        <p className="mt-3 text-xs text-muted-foreground/80">
          *Shadcn Labs isn&rsquo;t affiliated with or endorsed by{" "}
          <a
            href="https://github.com/shadcn"
            target="_blank"
            rel="noopener noreferrer"
            className={`rounded-sm underline decoration-foreground/30 underline-offset-4 transition-colors hover:text-foreground ${focusRing}`}
          >
            shadcn
          </a>
          .
        </p>

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {LINKS.map(({ label, href, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener"
                className={`group inline-flex h-9 items-center gap-2 rounded-full border border-foreground/10 bg-background/40 px-3.5 text-sm font-medium text-muted-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] backdrop-blur-md transition-colors hover:border-foreground/20 hover:bg-background/60 hover:text-foreground ${focusRing}`}
              >
                <Icon className="size-3.5 shrink-0 text-foreground" />
                {label}
                <ArrowUpRightIcon
                  aria-hidden
                  className="size-3 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="labs-members"
        className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28"
      >
        <p className="font-mono text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          The lab
        </p>
        <h2
          id="labs-members"
          className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl"
        >
          Shadcn Labs consists of<span className="text-brand">.</span>
        </h2>

        <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MEMBERS.map(({ name, href, blurb }) => {
            const self = href === "/";
            const className = `group flex h-full items-center justify-between gap-4 rounded-xl border px-4 py-3.5 transition-colors ${focusRing} ${
              self
                ? "border-brand/40 bg-brand/5 hover:border-brand/60"
                : "border-border hover:border-foreground/20 hover:bg-foreground/3"
            }`;
            const body = (
              <>
                <span className="min-w-0">
                  <span
                    className={`block font-medium ${self ? "font-pixel-display font-normal text-brand" : ""}`}
                  >
                    {name}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                    {blurb}
                  </span>
                </span>
                {self ? (
                  <span className="shrink-0 font-mono text-[10px] font-medium tracking-[0.16em] text-brand uppercase">
                    You are here
                  </span>
                ) : (
                  <ArrowUpRightIcon
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground transition-[translate,color] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                  />
                )}
              </>
            );

            return (
              <li key={name}>
                {self ? (
                  <Link href={href} className={className}>
                    {body}
                  </Link>
                ) : (
                  <a href={href} target="_blank" rel="noopener" className={className}>
                    {body}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
