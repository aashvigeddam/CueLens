import type { Metadata } from "next"
import { LegalPage, Section, P, Bullets, Callout } from "@/components/legal-page"

// Replace with a real contact address before launch. It is referenced by the
// intellectual property and general contact sections below.
const CONTACT = "legal@cuelens.app"
// Replace with the jurisdiction you actually operate from.
const JURISDICTION = "your state or country of residence"

export const metadata: Metadata = {
  title: "Terms of Use: CueLens",
  description:
    "The terms that govern use of CueLens, including upload rights, acceptable use, disclaimers, and limitation of liability.",
}

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="LEGAL"
      title="Terms of Use"
      intro="These terms govern your use of CueLens. By uploading a screenshot or running a scan, you agree to them. If you do not agree, please do not use the service."
      lastUpdated="26 August 2026"
    >
      <Section heading="1. What CueLens is">
        <P>
          CueLens is a heuristic interface review tool. You upload a screenshot, and an
          automated system returns observations about places where the visual treatment of
          an element may conflict with its meaning, such as a warning styled like a
          confirmation or a destructive action styled like a safe one.
        </P>
        <P>
          Every output is a suggestion for a human to evaluate. CueLens does not certify,
          approve, audit, or validate any interface, and it does not guarantee that it will
          find any particular issue or that the issues it reports are real.
        </P>
      </Section>

      <Section heading="2. What CueLens is not">
        <Callout>
          CueLens does not provide professional advice. Nothing it produces is legal,
          medical, clinical, financial, investment, accessibility, or regulatory advice, and
          no output should be relied on as a substitute for a qualified professional.
        </Callout>
        <P>
          The Finance and Medical review modes change which patterns the tool looks for.
          They do not make the tool a financial advisor, a clinical decision support system,
          a medical device, or a compliance instrument. They do not establish conformance
          with any standard or regulation, including FDA or IEC 62366 requirements.
        </P>
      </Section>

      <Section heading="3. Your uploads and the rights you need">
        <P>
          You keep all rights in what you upload. CueLens claims no ownership of your
          screenshots and does not acquire a license to use them for any purpose beyond
          running the scan you requested.
        </P>
        <Callout>
          You must have the right to upload every screenshot you submit. By uploading, you
          represent that you own the material or have permission from the rights holder, and
          that submitting it does not breach any contract, confidentiality obligation,
          licence, or non disclosure agreement you are bound by.
        </Callout>
        <P>You must not upload:</P>
        <Bullets
          items={[
            "Interfaces you do not have permission to share, including a competitor's product or a client's unreleased work covered by an agreement.",
            "Confidential or trade secret material.",
            "Personal information about other people, including names, contact details, account numbers, or identification documents.",
            "Health information, patient records, or anything covered by HIPAA or equivalent health privacy law.",
            "Payment card data, credentials, API keys, access tokens, or other secrets.",
            "Material that is unlawful in your jurisdiction.",
          ]}
        />
        <P>
          Screenshots are processed to produce your result and are not retained afterwards.
          The Privacy Policy describes exactly what happens to an upload.
        </P>
      </Section>

      <Section heading="4. Acceptable use">
        <P>You agree not to:</P>
        <Bullets
          items={[
            "Use the service to infringe intellectual property, misappropriate a trade secret, or extract a third party's design work for reuse.",
            "Send automated, scripted, or bulk traffic, or attempt to evade rate limits or other technical controls.",
            "Probe, scan, or test the security of the service, or interfere with its operation or availability.",
            "Attempt to manipulate the automated system into producing output that is unrelated to interface review, including by embedding instructions inside an uploaded image.",
            "Reverse engineer, resell, or present the service as your own.",
            "Use the service where the consequence of an incorrect or missed observation would be unsafe, including any use in the delivery of clinical care or in an automated financial decision.",
          ]}
        />
      </Section>

      <Section heading="5. Availability and changes">
        <P>
          The service is provided on an as available basis. It may change, be interrupted,
          or be discontinued at any time without notice, and access may be limited or
          withdrawn, including where use appears abusive or unlawful. These terms may be
          updated; continued use after an update means you accept the revised version.
        </P>
      </Section>

      <Section heading="6. No warranty">
        <P>
          The service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;,
          without warranty of any kind, whether express, implied, or statutory. To the
          fullest extent permitted by law, all warranties are disclaimed, including any
          implied warranty of merchantability, fitness for a particular purpose,
          non infringement, accuracy, and uninterrupted or error free operation.
        </P>
        <P>
          Automated analysis is imperfect by nature. It can miss real problems, report
          problems that are not real, and misdescribe what it sees. You are responsible for
          verifying any output before acting on it.
        </P>
      </Section>

      <Section heading="7. Limitation of liability">
        <P>
          To the fullest extent permitted by law, CueLens and anyone involved in providing
          it will not be liable for any indirect, incidental, special, consequential,
          exemplary, or punitive damages, or for lost profits, lost revenue, lost data, lost
          goodwill, or business interruption, arising out of or relating to your use of the
          service, on any theory of liability, even if advised of the possibility.
        </P>
        <P>
          To the fullest extent permitted by law, total aggregate liability arising out of or
          relating to the service is limited to the greater of the amount you paid to use it
          in the three months before the claim, or fifty United States dollars.
        </P>
        <P>
          Some jurisdictions do not allow certain exclusions or limitations, so parts of this
          section may not apply to you. Nothing here excludes liability that cannot lawfully
          be excluded.
        </P>
      </Section>

      <Section heading="8. Your responsibility for what you upload">
        <P>
          You agree to indemnify and hold harmless CueLens and its operators from any claim,
          demand, loss, liability, or expense, including reasonable legal fees, brought by a
          third party and arising out of material you uploaded or your use of the service in
          breach of these terms. This includes any claim that your upload infringed
          intellectual property, disclosed confidential information, or breached a privacy
          obligation.
        </P>
      </Section>

      <Section heading="9. Intellectual property concerns">
        <P>
          CueLens does not store uploaded screenshots, does not publish them, and does not
          build a library or dataset from them, so it does not host user submitted material
          that could be taken down.
        </P>
        <P>
          If you believe the service itself infringes your rights, or that someone is using
          it in a way that infringes yours, contact {CONTACT} with a description of the
          material, the basis of your claim, and how to reach you. Reports are reviewed and
          acted on where appropriate, including by restricting access.
        </P>
        <P>
          The CueLens name, logo, interface, and underlying code remain the property of their
          owner. These terms grant you no licence to them beyond using the service as
          intended.
        </P>
      </Section>

      <Section heading="10. Governing law">
        <P>
          These terms are governed by the laws of {JURISDICTION}, without regard to conflict
          of law rules. If a provision is found unenforceable, the rest remains in effect.
        </P>
      </Section>

      <Section heading="11. Contact">
        <P>Questions about these terms can be sent to {CONTACT}.</P>
      </Section>
    </LegalPage>
  )
}
