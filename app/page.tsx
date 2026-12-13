import { Hero } from "@/components/landing/hero";
import { LandingNav } from "@/components/landing/landing-nav";
import { SiteFooter } from "@/components/landing/footer";
import {
  ClosingCta,
  ModelsSection,
  StackStrip,
  TemplatesShowcase,
  WorkflowSection,
  WorkspaceBento,
} from "@/components/landing/sections";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg">
      <LandingNav />
      <main>
        <Hero />
        <StackStrip />
        <WorkspaceBento />
        <WorkflowSection />
        <TemplatesShowcase />
        <ModelsSection />
        <ClosingCta />
      </main>
      <SiteFooter />
    </div>
  );
}
