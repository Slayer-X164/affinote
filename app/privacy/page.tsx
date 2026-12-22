import type { Metadata } from "next";
import LegalLayout from "@/components/ui/LegalLayout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Affinote collects, uses, stores and protects your information.",
};

export default function PrivacyPage() {
  return (
    <LegalLayout
      label="Affinote privacy"
      title="Privacy Policy"
      updated="20 December 2026"
      intro="We want your personal gift pages to feel private and personal. This policy explains what we collect, why we use it, and the choices you have."
    >
      <p>
        This Privacy Policy applies to Affinote, its website, editor, account
        dashboard, payment flow and recipient pages (collectively, the
        “Service”). By using the Service, you acknowledge the practices
        described below. This page is a product-specific draft and should be
        reviewed with your legal adviser before publication if your operating
        entity, address or legal requirements differ.
      </p>

      <h2>1. Information we collect</h2>
      <h3>Information you provide</h3>
      <ul>
        <li>
          <strong>Account information:</strong> when you sign in with Google,
          we receive your name, verified email address, profile image and the
          provider identifier needed to keep your account and session secure.
        </li>
        <li>
          <strong>Gift content:</strong> messages, names, promises, titles and
          other text you enter into a template, plus photos you choose to
          upload.
        </li>
        <li>
          <strong>Drafts and purchases:</strong> saved drafts, gift links,
          template selections, order identifiers, payment status and purchase
          history.
        </li>
        <li>
          <strong>Support messages:</strong> your name, email address and
          message when you contact us.
        </li>
      </ul>
      <h3>Information created automatically</h3>
      <p>Store analytics use a random daily tab identifier in session storage, the gift design viewed and a broad referral category. We link that identifier to checkouts to measure how many visits lead to a purchase. We skip this measurement when your browser sends Do Not Track.</p>
      <ul>
        <li>
          Authentication cookies and session identifiers that keep you signed
          in and protect private account actions.
        </li>
        <li>
          A short-lived upload cookie used to authorize guest uploads for a
          free template.
        </li>
        <li>
          Basic request, security and error information needed to prevent
          abuse, rate-limit requests and keep the Service working.
        </li>
      </ul>

      <h2>2. How we use information</h2>
      <p>We use information to:</p>
      <ul>
        <li>create, save, display and share the gift page you request;</li>
        <li>authenticate your account and protect drafts and purchases;</li>
        <li>process payments, confirm orders and provide purchase recovery;</li>
        <li>send essential service or delivery communications when enabled;</li>
        <li>answer support requests and resolve technical issues;</li>
        <li>detect fraud, abuse, unauthorized access and security incidents; and</li>
        <li>maintain, measure and improve the reliability of the Service.</li>
      </ul>
      <p>
        We do not sell your personal information. We do not use your private
        gift text or photos to train a general-purpose AI model.
      </p>

      <h2>3. Gift links and recipient access</h2>
      <p>
        A published gift is designed to be viewed by anyone who has its unique
        link. The recipient does not need an Affinote account. Do not include
        information in a gift that you would not want someone with the link to
        see. Drafts and unpaid purchases remain account-protected.
      </p>

      <h2>4. Service providers</h2>
      <p>
        We use carefully selected providers to operate the Service. Depending
        on the feature you use, information may be processed by:
      </p>
      <ul>
        <li>
          <strong>Google</strong> for sign-in and account identity verification;
        </li>
        <li>
          <strong>Supabase and PostgreSQL</strong> for accounts, sessions,
          drafts, gift records and purchase history;
        </li>
        <li>
          <strong>Razorpay</strong> for payment checkout and payment
          confirmation. Affinote receives payment and order status, not your
          full card or banking credentials;
        </li>
        <li>
          <strong>Cloudflare R2</strong> for new private photo storage. New
          uploads are staged temporarily and promoted after a draft save or
          verified payment;
        </li>
        <li>
          <strong>ImageKit</strong> for compatible delivery of older photos
          uploaded before the R2 migration; and
        </li>
        <li>
          <strong>Resend or another configured mail provider</strong> for
          essential emails while email delivery is enabled.
        </li>
      </ul>
      <p>
        These providers may process information in countries other than where
        you live. Their own privacy notices apply to processing they perform
        on their platforms.
      </p>

      <h2>5. Storage and retention</h2>
      <p>
        We keep information only for as long as it is needed for the purposes
        described in this policy, to provide the Service, resolve disputes,
        meet accounting or legal obligations, and protect our users. You can
        delete drafts from your dashboard. Purchase records and published gift
        content may need to remain available so the purchased link works and
        payment records can be reconciled.
      </p>
      <p>
        Unfinished photo uploads are kept in temporary storage and are
        automatically expired according to our storage lifecycle settings.
        Permanent photos are retained while a draft or gift still references
        them, subject to cleanup and support requests.
      </p>

      <h2>6. Your choices and requests</h2>
      <p>
        You may ask us to access, correct or delete personal information, or to
        explain how it is being used. You may also ask us to close your account.
        Some information may need to be retained where required for payment,
        fraud prevention, security or legal purposes. Contact us at{" "}
        <a href="mailto:connectaffinote@gmail.com">connectaffinote@gmail.com</a>
        ; please write from the email address associated with your account when
        possible so we can verify the request.
      </p>

      <h2>7. Security</h2>
      <p>
        We use access controls, server-side sessions, private media storage,
        signed upload URLs and payment-provider verification designed to reduce
        unauthorized access. No online service can guarantee absolute security.
        If you believe your account or gift link has been compromised, contact
        us promptly.
      </p>

      <h2>8. Children</h2>
      <p>
        The Service is not directed to children. Do not create an account or
        submit personal information if you are not legally able to do so in
        your location.
      </p>

      <h2>9. Changes to this policy</h2>
      <p>
        We may update this policy when the Service, providers or legal
        requirements change. We will update the date at the top of this page.
        Material changes will be communicated through the Service or another
        reasonable channel where appropriate.
      </p>
    </LegalLayout>
  );
}
