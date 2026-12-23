import Link from 'next/link';
import SiteNav from './SiteNav';
import SiteFooter from './SiteFooter';
import guides from '../data/guides.json';

export default function GuidePage({ slug }) {
  const guide = guides[slug];
  return <>
    <SiteNav />
    <main className="section discovery-guide container">
      <nav aria-label="Breadcrumb"><Link href="/">Home</Link>{slug!=='index' && <> / <Link href="/guides">Guides</Link></>}</nav>
      <h1>{guide.title}</h1>
      <p className="discovery-intro">{guide.description}</p>
      {guide.sections?.map(section=><section key={section.question}><h2>{section.question}</h2><p>{section.answer}</p>{section.links?.length>0 && <ul>{section.links.map(([label,href])=><li key={href}><a href={href}>{label}</a></li>)}</ul>}</section>)}
      <section><h2>{slug==='index'?'Choose a guide':'More guides'}</h2><ul className="discovery-guide-list">{Object.entries(guides).filter(([key])=>key!=='index' && key!==slug).map(([key,g])=><li key={key}><Link href={`/guides/${key}`}>{g.title}</Link><p>{g.description}</p></li>)}</ul></section>
    </main>
    <SiteFooter />
  </>;
}
