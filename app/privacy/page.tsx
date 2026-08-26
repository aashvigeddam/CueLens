import type { Metadata } from "next"
import { LegalPage, Section, P, Bullets, Callout } from "@/components/legal-page"

// Replace with a real contact address before launch.
const CONTACT = "privacy@cuelens.app"

export const metadata: Metadata = {
  title: "Privacy Policy: CueLens",
  description:
    "How CueLens handles uploaded screenshots: processed in memory, never stored, never used for training.",
}

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="PRIVACY"
      title="Privacy Policy"
      intro="CueLens is built so that there is very little to protect. Screenshots are processed to produce your result and are not saved. This page explains precisely what happens to an upload and who is involved."
      lastUpdated="26 August 2026"
    >
      <Section heading="The short version">
        <Callout>
          Your screenshot is held in memory only for as long as the scan takes, is never
          written to a database or disk, is never used to train any model, and is never
          published, sold, or shared with anyone other than the processing provider needed to
          produce your result.
        </Callout>
      </Section>

      <Section heading="What happens to a screenshot">
        <P>Each scan follows the same path, and it ends there:</P>
        <Bullets
          items={[
            "Your browser creates a local preview of the image. That preview never leaves your device and disappears when you close the tab.",
            "When you run a scan, the image is sent over an encrypted connection to the CueLens server, where it exists only in memory for the duration of the request.",
            "The server checks the file's actual bytes to confirm it is a PNG, JPEG, or WebP, then forwards it to Anthropic's API for analysis.",
            "The returned findings are sent back to your browser and the image is released from memory when the request ends.",
            "Nothing about the image, its contents, or the findings is stored afterwards.",
          ]}
        />
        <P>
          There is no database, no file storage, and no user account system in CueLens. There
          is nothing to retrieve later, because nothing is kept.
        </P>
      </Section>

      <Section heading="What is not done with your uploads">
        <Bullets
          items={[
            "They are not used to train, fine tune, or evaluate any machine learning model.",
            "They are not retained to build a dataset, benchmark, gallery, or design library.",
            "They are not sold, rented, or shared for advertising or marketing.",
            "They are not reviewed by a person as a matter of routine.",
            "Their contents are not written to server logs.",
          ]}
        />
      </Section>

      <Section heading="Who processes data on our behalf">
        <P>Two providers are involved in running the service:</P>
        <Bullets
          items={[
            <>
              <strong>Anthropic</strong> provides the model that analyzes the screenshot. The
              image is transmitted to its API to generate your result. Anthropic states that
              inputs and outputs submitted through its commercial API are not used to train
              its models. Its current policies are published at anthropic.com.
            </>,
            <>
              <strong>Vercel</strong> hosts the site and runs the server code. As with any web
              host, its infrastructure processes the network requests needed to serve pages
              and handle uploads.
            </>,
          ]}
        />
      </Section>

      <Section heading="Limited technical data">
        <P>
          Running the service safely requires a small amount of operational data, none of
          which includes the contents of your screenshot:
        </P>
        <Bullets
          items={[
            "An IP address derived from the request is held briefly in server memory to enforce rate limits and prevent abuse. It is not written to a database and is discarded automatically within minutes.",
            "Error events record the type of failure that occurred, for example a timeout or an invalid response shape. They deliberately exclude error messages that could quote request content.",
            "Aggregate page analytics from Vercel Analytics record page views and general usage patterns. Uploaded images and scan results are never sent to analytics.",
          ]}
        />
        <P>
          CueLens sets no advertising or tracking cookies and does not build a profile of you
          across sites.
        </P>
      </Section>

      <Section heading="Please do not upload sensitive material">
        <Callout>
          Because a screenshot can accidentally capture far more than intended, please review
          the image before uploading and crop or redact anything sensitive.
        </Callout>
        <P>
          Do not upload personal information about other people, health or patient
          information, payment card data, credentials, API keys, government identification, or
          confidential material you are not permitted to share. The Terms of Use set this out
          as a condition of using the service.
        </P>
      </Section>

      <Section heading="Your rights">
        <P>
          Privacy law in many regions gives you the right to access, correct, delete, or port
          personal data an organisation holds about you, and to object to certain processing.
          Those rights apply here in an unusual way: CueLens holds no stored personal data and
          keeps no record linking any upload to any person, so there is no archive to search,
          export, or erase.
        </P>
        <P>
          If you have a question about your data, or believe the service is processing
          something it should not, write to {CONTACT} and it will be looked into.
        </P>
      </Section>

      <Section heading="Children">
        <P>
          CueLens is a tool for interface design work and is not directed at children. It does
          not knowingly collect information from anyone under 13, and it does not collect the
          kind of information that would identify a user in the first place.
        </P>
      </Section>

      <Section heading="Security">
        <P>
          Traffic is encrypted in transit. Uploads are size limited and validated by their
          actual file signature rather than a claimed file type, requests are rate limited,
          and the model credential is held only on the server and is never exposed to the
          browser. No system is perfectly secure, and the strongest protection here remains
          structural: material that is never stored cannot be exposed by a later breach.
        </P>
      </Section>

      <Section heading="Changes and contact">
        <P>
          If this policy changes, the date at the top of the page will change with it. Any
          change that would reduce the protections described here would be a material change
          and would be noted clearly. Questions can be sent to {CONTACT}.
        </P>
      </Section>
    </LegalPage>
  )
}
