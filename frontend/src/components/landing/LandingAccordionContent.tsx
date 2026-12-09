interface LandingAccordionContentProps {
  copy: {
    paragraphsHtml: readonly string[];
    itemsHtml?: readonly string[];
    ordered?: boolean;
  };
  listClassName?: string;
}

// These snippets come from the archived site's static landing copy.
export function LandingAccordionContent({ copy, listClassName }: LandingAccordionContentProps) {
  const { paragraphsHtml, itemsHtml, ordered } = copy;
  const List = ordered ? 'ol' : 'ul';

  return (
    <>
      {paragraphsHtml.map((html) => <p key={html} dangerouslySetInnerHTML={{ __html: html }} />)}
      {itemsHtml && (
        <List className={listClassName}>
          {itemsHtml.map((html) => <li key={html} dangerouslySetInnerHTML={{ __html: html }} />)}
        </List>
      )}
    </>
  );
}
