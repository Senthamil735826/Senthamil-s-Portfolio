import CopyEmail from "@/components/CopyEmail";
import DisplaceText from "@/components/DisplaceText";
import Section from "@/components/Section";
import { site } from "@/data/site";

export default function Contact() {
  return (
    <Section id="contact" label={site.contact.label}>
      <div className="space-y-12">
        <h2 className="font-display text-6xl leading-[0.9] tracking-[0.02em] sm:text-8xl lg:text-9xl">
          <DisplaceText text={site.contact.heading} />
        </h2>

        <div className="flex flex-col justify-between gap-8 border-t border-line pt-8 md:flex-row md:items-center">
          <CopyEmail
            email={site.contact.email}
            copyLabel={site.contact.copyLabel}
            copiedLabel={site.contact.copiedLabel}
          />

          <ul className="flex flex-wrap items-center gap-6">
            {site.contact.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted underline-offset-4 hover:text-fg hover:underline"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
