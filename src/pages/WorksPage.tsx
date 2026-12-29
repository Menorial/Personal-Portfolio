import { useSearchParams } from 'react-router-dom';
import Footer from '../components/Footer';
import ProjectCard from '../components/ProjectCard';
import { usePageMeta } from '../hooks/usePageMeta';
import { works } from '../data/works';

const groups = Array.from(new Set(works.flatMap(work => work.category ? [work.category] : [])));

export default function WorksPage() {
  usePageMeta('作品 — 祁玉', '精选项目与探索，涵盖 AI 应用、开发工具与全栈项目。');
  const [params, setParams] = useSearchParams();
  const group = groups.find(item => item === params.get('category')) ?? '';
  const projects = group ? works.filter(work => work.category === group) : works;

  function filter(category: string) {
    const next = new URLSearchParams();
    if (category) next.set('category', category);
    setParams(next, { replace: true, preventScrollReset: true, viewTransition: true });
  }

  return (
    <main className="paper min-h-screen">
      <section className="folio-wrap work-list">
        <p className="kicker">PORTFOLIO</p>
        <h1>作品集</h1>
        <p className="lede">我独立开发的 AI 工具和全栈应用。</p>
        <div className="category-filter" role="group" aria-label="项目分类">
          {['', ...groups].map(item => (
            <button key={item} aria-pressed={group === item} onClick={() => filter(item)}>
              {item || '全部作品'}
            </button>
          ))}
        </div>
        <div className="project-grid" aria-live="polite">
          {projects.map(work => <ProjectCard key={work.id} work={work} />)}
        </div>
      </section>
      <Footer />
    </main>
  );
}
