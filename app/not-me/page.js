// /not-me: the owner opens this once on each phone or computer so their own visits aren't
// counted in Web Analytics. /not-me?undo counts this device again. Not linked from anywhere.
import NotMe from './NotMe';

export const metadata = { title: 'Hillgorithm', robots: { index: false, follow: false } };

export default function Page() {
  return <NotMe />;
}
