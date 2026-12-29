import { useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { assetUrl } from '../lib/asset';
import type { WorkItem } from '../data/works';

const icons: Record<string, string> = {
  Python: 'python',
  FastAPI: 'fastapi',
  'Vue 3': 'vuejs',
  'Chrome CDP': 'chrome',
  Java: 'java',
  'Spring Boot': 'spring',
};

function ProjectStack({ tags = [] }: { tags?: string[] }) {
  const [open, setOpen] = useState(false);
  const extra = tags.slice(3);
  const id = useId();

  return (
    <div className="project-stack" role="group" aria-label="技术栈">
      {tags.slice(0, 3).map(name => (
        <span className="stack-item" key={name} title={name}>
          {icons[name] && <img src={assetUrl('images/tech/' + icons[name] + '.svg')} width="17" height="17" alt="" />}
          {name === 'Chrome CDP' ? <span><span className="cdp-prefix">Chrome </span>CDP</span> : name}
        </span>
      ))}
      {extra.length > 0 && (
        <div className="stack-more" onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}>
          <button type="button" aria-expanded={open} aria-controls={id}
            aria-label={(open ? '收起' : '查看') + '另外 ' + extra.length + ' 项技术'}
            onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}
            onClick={event => {
              event.currentTarget.focus({ preventScroll: true });
              setOpen(!open);
            }}>
            +{extra.length}
          </button>
          <span id={id} hidden={!open} className="stack-extra">{extra.join(' · ')}</span>
        </div>
      )}
    </div>
  );
}

export function ProjectArt({ work }: { work: WorkItem }) {
  const image = assetUrl(work.art ?? work.imageHref);
  return (
    <div className="project-art" data-tone={work.tone} style={{ viewTransitionName: 'art-' + work.id }}>
      {image && <img src={image} alt="" decoding="async" />}
    </div>
  );
}

export default function ProjectCard({ work }: { work: WorkItem }) {
  const { pathname, search, hash } = useLocation();
  return (
    <article className="project-card">
      <ProjectArt work={work} />
      <div className="card-copy">
        <h3>
          <Link viewTransition to={'/work/' + work.id} state={{ from: pathname + search + hash }}>
            {work.title}
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M4 12h15m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </h3>
        <p>{work.tagline}</p>
        <div className="card-base">
          <ProjectStack tags={work.tags} />
          <a className="source-link" href={work.githubHref} target="_blank" rel="noreferrer"
            aria-label={'GitHub · ' + work.title + '（在新标签页打开）'}>
            <img src={assetUrl('images/tech/github.svg')} width="16" height="16" alt="" />
            GitHub
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor"
              strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 13 13 3M4 3h9v9" />
            </svg>
          </a>
        </div>
      </div>
    </article>
  );
}
