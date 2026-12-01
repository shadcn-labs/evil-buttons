import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { SHADCN_LABS_URL, ShadcnLabsLogotype } from "@/components/shadcn-labs";

/** Where the links under the headline go. */
const LINKS = [
  { label: "X", href: "https://x.com/shadcnlabs" },
  { label: "Website", href: SHADCN_LABS_URL },
  { label: "GitHub", href: "https://github.com/shadcn-labs" },
];

/**
 * What Shadcn Labs is made of: Evil Buttons first, then the lab's projects as
 * shadcn-labs.com lists them.
 */
const MEMBERS = [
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
  "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const textLink = `text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground ${focusRing}`;

/**
 * /shadcn-labs — Evil Buttons joining Shadcn Labs: the joint lockup, the
 * announcement and its links, then what the lab consists of. Plain
 * background throughout, so every line reads at full contrast.
 */
export function ShadcnLabsPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 pt-16 pb-24 sm:px-6 sm:pt-24 sm:pb-32">
      <section aria-labelledby="labs-title">
        <div className="flex items-center gap-3 text-foreground">
          <Image src="/logo.png" alt="" width={288} height={192} className="h-auto w-7" />
          <span aria-hidden className="text-muted-foreground">
            ×
          </span>
          <ShadcnLabsLogotype className="h-3.5 w-auto" />
          <span className="sr-only">Evil Buttons × Shadcn Labs</span>
        </div>

        <h1
          id="labs-title"
          className="mt-8 text-4xl leading-[1.1] font-semibold tracking-[-0.03em] text-balance sm:text-5xl"
        >
          <span className="font-pixel-display font-normal text-brand">Evil Buttons</span> is now
          part of Shadcn Labs.
        </h1>

        <p className="mt-6 text-base leading-relaxed text-foreground/80 sm:text-lg">
          At Shadcn Labs, we are committed to building open-source technologies
          that push the limits of the{" "}
          <a
            href="https://github.com/shadcn-ui"
            target="_blank"
            rel="noopener noreferrer"
            className={textLink}
          >
            shadcn/ui
          </a>{" "}
          ecosystem.
        </p>

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
          {LINKS.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener"
                className={`group inline-flex items-center gap-1 text-foreground/80 transition-colors hover:text-foreground ${focusRing}`}
              >
                {label}
                <ArrowUpRightIcon
                  aria-hidden
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="labs-members" className="mt-20 sm:mt-28">
        <h2 id="labs-members" className="text-sm font-medium text-muted-foreground">
          Shadcn Labs consists of
        </h2>

        <ul className="mt-4 divide-y divide-border border-y border-border">
          {MEMBERS.map(({ name, href, blurb }) => {
            const self = href === "/";
            const row = (
              <>
                <span className={self ? "font-medium text-brand" : "font-medium"}>{name}</span>
                <span className="hidden min-w-0 flex-1 truncate text-right text-muted-foreground sm:block">
                  {blurb}
                </span>
                <ArrowUpRightIcon
                  aria-hidden
                  className="ml-auto size-4 shrink-0 text-muted-foreground transition-[translate,color] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground sm:ml-0"
                />
              </>
            );
            const className = `group flex items-center gap-6 py-3.5 text-sm transition-colors hover:text-foreground ${focusRing}`;

            return (
              <li key={name}>
                {self ? (
                  <Link href={href} className={className}>
                    {row}
                  </Link>
                ) : (
                  <a href={href} target="_blank" rel="noopener" className={className}>
                    {row}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        <p className="mt-6 text-xs text-muted-foreground">
          Shadcn Labs isn&rsquo;t affiliated with or endorsed by{" "}
          <a
            href="https://github.com/shadcn"
            target="_blank"
            rel="noopener noreferrer"
            className={textLink}
          >
            shadcn
          </a>
          .
        </p>
      </section>
    </main>
  );
}
