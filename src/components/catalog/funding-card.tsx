// A grant of the Funding page on the card system: programme logo, title and
// subtitle, period, description, tags, recipients and the official links
import { contributors } from '@/lib/contributors';
import {
  type Grant,
  grantSubtitle,
  grantTags,
  grantTitle,
  PROGRAMMES,
  recipientLabel,
  recipients,
} from '@/lib/funding';
import {
  ActionButton,
  ButtonBar,
  Card,
  CardDescription,
  CardPeriod,
  CardTags,
  ContactSection,
  ResourceHeader,
  Tag,
} from './card';

// Each programme (`category`) by name, for its logo
const PROGRAMME_BY_NAME = Object.fromEntries(
  PROGRAMMES.map((programme) => [programme.name, programme]),
);

/** A grant of the Funding page */
export function FundingCard({ grant }: { grant: Grant }) {
  const programme = PROGRAMME_BY_NAME[grant.category];
  const people = recipients(grant, contributors);
  return (
    <Card id={`grant-${grant.id}`} layout="funding">
      <ResourceHeader
        logo={programme?.logo ?? null}
        logoAlt={programme?.alt ?? `${grant.category} logo`}
        logoKind={programme?.wide ? 'wide' : 'tile'}
        name={grantTitle(grant)}
        subtitle={grantSubtitle(grant)}
      />
      <CardPeriod>{grant.formattedDuration}</CardPeriod>
      <CardDescription>{grant.description}</CardDescription>
      <CardTags>
        {grantTags(grant).map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </CardTags>
      <ContactSection person={people} role={recipientLabel(people.length)} />
      <ButtonBar>
        {grant.links?.map(({ label, url }) => (
          <ActionButton href={url} key={url} primary={false}>
            {label}
          </ActionButton>
        ))}
      </ButtonBar>
    </Card>
  );
}
