import { Link } from "react-router-dom";
import { ArrowUpRight, Heart, MessageSquare } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Container } from "@/components/site/primitives";
import { siteConfig } from "@/lib/seo-config";

/**
 * /review: the link we send clients after a project. Not in the navigation, sitemap or index.
 * Every client sees every review site (no "review gating"), plus a private way to raise anything.
 */
export default function ReviewPage() {
  const links = siteConfig.reviewLinks.filter((l) => l.url);
  return (
    <>
      <SEOHead title="Review Cardinal Consulting" description="Thank you for working with Cardinal Consulting. Share your experience in a review." url={`${siteConfig.url}/review`} noindex />
      <div className="min-h-screen bg-white">
        <Header />
        <main id="main" className="pb-20 pt-28 lg:pt-32">
          <Container className="max-w-3xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <Heart className="h-6 w-6" />
            </span>
            <h1 className="mt-6 font-display text-4xl leading-[1.08] text-gray-900 md:text-5xl">Thank you for working with us</h1>
            <p className="mt-5 text-lg leading-relaxed text-gray-600">
              Reviews are how other Houston businesses decide who to trust with their website. If you have two minutes, we'd be grateful if you shared your honest experience, good or bad, on any of these sites.
            </p>
            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {links.map((l) => (
                <a
                  key={l.name}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-2xl border border-gray-200 p-6 transition-colors hover:border-gray-900"
                >
                  <span>
                    <span className="block text-sm text-gray-500">Leave a review on</span>
                    <span className="font-display text-2xl font-semibold text-gray-900">{l.name}</span>
                  </span>
                  <ArrowUpRight className="h-6 w-6 text-gray-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600" />
                </a>
              ))}
            </div>
            <div className="mt-10 rounded-2xl bg-gray-50 p-6">
              <p className="flex items-center gap-2 font-semibold text-gray-900">
                <MessageSquare className="h-5 w-5 text-brand-600" /> Something we should know directly?
              </p>
              <p className="mt-2 text-gray-600">
                You can always reach Hunain at{" "}
                <a href={`mailto:${siteConfig.contact.email}`} className="font-medium text-gray-900 underline underline-offset-2">{siteConfig.contact.email}</a> or{" "}
                <a href="tel:+12819017016" className="font-medium text-gray-900 underline underline-offset-2">{siteConfig.contact.formattedPhone}</a>. This is in addition to, not instead of, a public review.
              </p>
            </div>
            <p className="mt-10 text-sm text-gray-500">
              <Link to="/" className="underline underline-offset-2 hover:text-gray-900">Back to the website</Link>
            </p>
          </Container>
        </main>
        <Footer showCta={false} />
      </div>
    </>
  );
}
