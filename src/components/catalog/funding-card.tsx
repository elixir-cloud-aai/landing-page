// A grant of the Funding page on the card system: square logo, short title and
// period, the labelled details, description, acknowledgement, recipients and
// the official links
import Image from 'next/image';
import { contributors } from '@/lib/contributors';
import {
  EU_EMBLEM,
  type Grant,
  grantDetails,
  grantLogo,
  grantTitle,
  recipientLabel,
  recipients,
} from '@/lib/funding';
import {
  ActionButton,
  ButtonBar,
  Card,
  CardAcknowledgement,
  CardDescription,
  CardDetails,
  ContactSection,
  ResourceHeader,
} from './card';

function Acknowledgement({
  euEmblem,
  text,
}: NonNullable<Grant['acknowledgement']>) {
  return (
    <>
      {euEmblem && (
        // On white in both themes, as the official file is made for it, with
        // the free space around the flag that the EU asks for
        <div className="mb-4 mt-3 w-fit rounded-md bg-white p-1">
          <Image
            alt={EU_EMBLEM.alt}
            className="max-w-none object-contain"
            height={EU_EMBLEM.height}
            src={EU_EMBLEM.src}
            style={{ width: EU_EMBLEM.width, height: EU_EMBLEM.height }}
            width={EU_EMBLEM.width}
          />
        </div>
      )}
      <p className="text-xs leading-5 text-muted-foreground">{text}</p>
    </>
  );
}

/** A grant of the Funding page */
export function FundingCard({ grant }: { grant: Grant }) {
  const logo = grantLogo(grant);
  const people = recipients(grant, contributors);
  return (
    <Card id={`grant-${grant.id}`} layout="funding">
      <ResourceHeader
        logo={logo.src}
        logoAlt={logo.alt}
        logoKind="large"
        name={grantTitle(grant)}
        subtitle={grant.formattedDuration}
      />
      <CardDetails details={grantDetails(grant)} />
      <CardDescription>{grant.description}</CardDescription>
      <CardAcknowledgement>
        {grant.acknowledgement && (
          <Acknowledgement {...grant.acknowledgement} />
        )}
      </CardAcknowledgement>
      <ContactSection person={people} role={recipientLabel(people.length)} />
      <ButtonBar>
        {grant.links?.map(({ label, url }) => (
          <ActionButton
            href={url}
            key={url}
            // Many grants have a link of the same name
            label={`${label}: ${grant.project}`}
            primary={false}
          >
            {label}
          </ActionButton>
        ))}
      </ButtonBar>
    </Card>
  );
}
