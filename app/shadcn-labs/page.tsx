import type { Metadata } from "next";
import { LandingFooter } from "@/components/landing/landing-footer";
import { Navbar } from "@/components/landing/landing-page";
import { ShadcnLabsPage } from "@/components/labs/shadcn-labs-page";

export const metadata: Metadata = {
  title: "Evil Buttons × Shadcn Labs",
  description:
    "Evil Buttons is now part of Shadcn Labs — open-source technologies that push the limits of the shadcn/ui ecosystem.",
  alternates: {
    canonical: "/shadcn-labs",
  },
};

export default function Page() {
  return (
    // <body> never scrolls, so the page is its own scroll container, as on the landing.
    <div className="docs-scroll h-full overflow-y-auto bg-background text-foreground">
      <Navbar />
      <ShadcnLabsPage />
      <LandingFooter />
    </div>
  );
}
