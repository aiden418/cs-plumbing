import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container";
import PageHero from "@/components/ui/PageHero";
import Section from "@/components/ui/Section";
import { BUSINESS } from "@/lib/business";

export const metadata: Metadata = {
  title: "SMS Terms",
  description: `Terms for service and promotional text messages from ${BUSINESS.fullName}.`,
  alternates: { canonical: "/sms-terms" },
};

export default function SmsTermsPage() {
  return (
    <>
      <PageHero layout="plain" size="sm" title="SMS Terms" />
      <Section tone="white" spacing="none" className="py-12">
        <Container>
          <div className="rich-text post-body max-w-3xl">
            <p>
              {BUSINESS.fullName} offers optional text messages. You can opt in to service
              texts, promotional texts, or both using the separate checkboxes on our{" "}
              <Link href="/contact">contact form</Link>. Consent is not a condition of purchase.
            </p>
            <ul>
              <li>Service texts include scheduling, appointment reminders, and updates about your plumbing request.</li>
              <li>Promotional texts include occasional offers on plumbing services.</li>
            </ul>
            <p>
              Message frequency varies. Message and data rates may apply. Reply STOP to opt out
              or HELP for assistance. You can also call{" "}
              <a href={BUSINESS.phoneHref}>{BUSINESS.phone}</a> or email{" "}
              <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> for help.
            </p>
            <p>Carriers are not liable for delayed or undelivered messages.</p>
            <p>See our <Link href="/privacy-policy">Privacy Policy</Link> for how we handle your information.</p>
          </div>
        </Container>
      </Section>
    </>
  );
}
