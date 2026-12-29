import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import Footer from '../components/Footer';
import Lightbox from '../components/Lightbox';
import { ProjectArt } from '../components/ProjectCard';
import ShareButton from '../components/ShareButton';
import { usePageMeta } from '../hooks/usePageMeta';
import { assetUrl } from '../lib/asset';
import { works } from '../data/works';

export default function WorkDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [preview, setPreview] = useState<string>();
  const close = useCallback(() => setPreview(undefined), []);
  const index = works.findIndex(item => item.id === id);
  const work = works[index];
  const prev = works[index - 1];
  const next = works[index + 1];
  usePageMeta(`${work?.title ?? '作品'} — 祁玉`, work?.tagline ?? '精选项目与探索。');

  useEffect(() => {
    if (preview) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      if ((event.target as HTMLElement)?.closest('input,textarea,select,[contenteditable]')) return;
      const target = event.key === 'ArrowLeft' ? prev : event.key === 'ArrowRight' ? next : null;
      if (target) navigate('/work/' + target.id, { viewTransition: true, replace: !!state?.from, state });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, prev, next, preview, state]);

  if (!work) return <Navigate to="/work" replace />;
  const diagram = assetUrl(work.heroImageHref ?? work.imageHref);
  const paragraphs = work.summary?.split('\n\n') ?? [];
  const number = String(index + 1).padStart(2, '0');
  const fromHome = state?.from?.startsWith('/#') || state?.from === '/' || state?.from?.startsWith('/?');

  return (
    <main className="paper">
      <article className="folio-wrap case-page">
        {state?.from ? (
          <button className="back-link" onClick={() => navigate(-1)}>← 返回{fromHome ? '精选作品' : '作品列表'}</button>
        ) : <Link viewTransition to="/work" className="back-link">← 返回作品列表</Link>}

        <header className="case-intro">
          <div>
            <p className="kicker">PROJECT {number}</p>
            <h1>{work.title}</h1>
            <p className="lede">{work.tagline}</p>
            <div className="case-actions">
              <a className="btn-primary" href={work.githubHref} target="_blank" rel="noreferrer">GitHub 仓库 ↗</a>
              {work.demoHref && <a className="btn-ghost" href={work.demoHref} target="_blank" rel="noreferrer">在线演示 ↗</a>}
              <ShareButton title={work.title} />
            </div>
          </div>
          <ProjectArt work={work} />
        </header>
        <dl className="case-meta">
          {work.role && <div><dt>项目角色</dt><dd>{work.role}</dd></div>}
          <div><dt>技术栈</dt><dd>{work.tags?.join('　/　')}</dd></div>
        </dl>

        {paragraphs.length > 0 && <section className="chapter">
          <h2>项目概览</h2>
          <div className="chapter-body">
            {paragraphs.map((text, i) => {
              const parts = text.match(/^(背景|技术方案|结果)：(.*)$/s);
              return <div key={i}>{parts && <h3>{parts[1]}</h3>}<p>{parts?.[2] ?? text}</p></div>;
            })}
          </div>
        </section>}

        {diagram && <section className="chapter">
          <h2>系统架构</h2>
          <button className="diagram" onClick={() => setPreview(diagram)} aria-label="放大查看系统架构图">
            <img src={diagram} alt={work.title + '架构图'} decoding="async" />
            <span aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M12 3h5v5m0-5-6 6M3 12v5h5m-5 0 6-6"/>
              </svg>
            </span>
          </button>
        </section>}

        {!!work.highlights?.length && <section className="chapter">
          <h2>技术难点与解法</h2>
          <ol className="chapter-body">
            {work.highlights.map((text, i) => (
              <li key={text}>
                <span aria-hidden="true">{String(i + 1).padStart(2,'0')}</span>
                <div>
                  {work.highlightTitles?.[i] && <h3>{work.highlightTitles[i]}</h3>}
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>}

        {work.gallery?.map((src, i) => (
          <button key={src} className="diagram mb-6" onClick={() => setPreview(assetUrl(src))}>
            <img src={assetUrl(src)} alt={work.title + '截图 ' + (i + 1)} loading="lazy" />
          </button>
        ))}

        <nav aria-label="作品导航" className="case-nav">
          {prev && <Link viewTransition replace={!!state?.from} state={state} to={'/work/' + prev.id}><small>← 上一个</small>{prev.title}</Link>}
          {next && <Link viewTransition replace={!!state?.from} state={state} className="ml-auto text-right" to={'/work/' + next.id}><small>下一个 →</small>{next.title}</Link>}
        </nav>
      </article>
      {preview && <Lightbox image={preview} title={work.title} onClose={close} />}
      <Footer />
    </main>
  );
}
