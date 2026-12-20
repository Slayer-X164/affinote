import type { Metadata } from "next";
import LegalLayout from "@/components/ui/LegalLayout";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that apply when you use Affinote and purchase a gift page.",
};

export default function TermsPage() {
  return (
    <LegalLayout
      label="Affinote terms"
      title="Terms of Service"
      updated="20 December 2026"
      intro="These terms keep Affinote useful, safe and clear for people creating and receiving personal gift pages."
    >
      <p>
        These Terms of Service (“Terms”) govern your use of Affinote, including
        the website, editor, account dashboard, payment flow and published gift
        pages. By using the Service, you agree to these Terms. If you do not
        agree, please do not use the Service.
      </p>
      <p>
        Affinote is currently operated under the Affinote brand. Before launch,
        replace this wording with the registered legal entity name, business
        address and governing-jurisdiction details if they differ.
      </p>

      <h2>1. Eligibility and accounts</h2>
      <p>
        You must be legally able to enter into these Terms. You are responsible
        for the accuracy of information you provide and for keeping access to
        your Google account and Affinote sessions secure. Do not share account
        credentials or use another person&apos;s account without permission.
      </p>

      <h2>2. Creating and sharing gifts</h2>
      <p>
        Affinote lets you customize templates with your own text and photos.
        You are responsible for reviewing your gift before publishing or
        purchasing it, including names, spelling, links and images. Published
        gift pages are accessible to anyone who receives or otherwise obtains
        the unique link.
      </p>
      <p>You must not use the Service to:</p>
      <ul>
        <li>violate a person&apos;s privacy, publicity, copyright or other rights;</li>
        <li>upload unlawful, abusive, hateful, threatening or exploitative content;</li>
        <li>upload malware, confidential credentials or content you do not have permission to use;</li>
        <li>harass, impersonate, defraud or target another person; or</li>
        <li>attack, probe, overload, reverse engineer or interfere with the Service.</li>
      </ul>

      <h2>3. Your content</h2>
      <p>
        You retain ownership of the text and photos you submit. You give
        Affinote a limited, non-exclusive license to host, process, reproduce,
        resize, transmit and display that content only as needed to provide,
        secure and improve the Service you requested. This permission ends when
        the content is deleted, except where retention is required for legal,
        security, payment or backup purposes.
      </p>
      <p>
        You promise that you have the rights and permissions needed for every
        photo, message and other item you submit. You are responsible for
        obtaining consent from people shown in a photo or named in a gift.
      </p>

      <h2>4. Payments and digital delivery</h2>
      <p>
        Prices are shown before payment and may change for future purchases. A
        payment is processed through Razorpay. Affinote receives confirmation
        from the payment provider before making a paid gift available.
      </p>
      <p>
        Gift pages are digital products. Because personalization and digital
        delivery may begin immediately, refunds are generally not available
        after a gift has been generated or made available, except where
        required by applicable law or where Affinote approves a refund for a
        duplicate, failed or materially defective purchase. Contact us promptly
        if a payment was captured but your gift is not available.
      </p>

      <h2>5. Ownership of Affinote</h2>
      <p>
        The Affinote name, brand, interface, template designs, source code,
        artwork and Service technology belong to Affinote or its licensors.
        These Terms give you permission to use the Service for personal,
        lawful purposes, not to copy, resell, scrape or redistribute Affinote
        itself.
      </p>

      <h2>6. Third-party services</h2>
      <p>
        Sign-in, payment, storage, email and some media delivery features rely
        on third-party providers. Their services may have separate terms,
        privacy notices, outages or limitations. Affinote is not responsible for
        a third party&apos;s independent service, although we will try to help with
        issues affecting your Affinote purchase.
      </p>

      <h2>7. Availability and changes</h2>
      <p>
        We may change, pause or discontinue parts of the Service, templates or
        integrations. We may remove content or restrict an account when we
        reasonably believe it violates these Terms, threatens security, creates
        legal risk or harms another person. We will take reasonable steps to
        preserve access to valid paid gifts where practical.
      </p>

      <h2>8. Disclaimers and liability</h2>
      <p>
        The Service is provided on an “as available” basis. We do not promise
        that it will always be uninterrupted, error-free or compatible with
        every device or browser. To the extent permitted by law, Affinote will
        not be liable for indirect, incidental, special or consequential losses
        arising from use of the Service. Nothing in these Terms limits a right
        or remedy that cannot lawfully be limited.
      </p>

      <h2>9. Indemnity</h2>
      <p>
        To the extent permitted by law, you agree to cover losses and reasonable
        costs arising from your unlawful use of the Service, your violation of
        these Terms, or content you submitted without the necessary rights or
        permissions.
      </p>

      <h2>10. Governing law and contact</h2>
      <p>
        These Terms are governed by the laws applicable to the Affinote
        operator, subject to any mandatory consumer protections that apply to
        you. Questions, complaints and purchase-support requests can be sent to{" "}
        <a href="mailto:connectaffinote@gmail.com">connectaffinote@gmail.com</a>.
      </p>

      <h2>11. Changes to these Terms</h2>
      <p>
        We may update these Terms when the Service or legal requirements change.
        The updated version will show a new date at the top of this page. Your
        continued use after an update means you accept the revised Terms to the
        extent permitted by law.
      </p>
    </LegalLayout>
  );
}
