import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FadeUp } from '../components/FadeUp';
import Footer from '../components/Footer';
import { usePageMeta } from '../hooks/usePageMeta';
import { assetUrl } from '../lib/asset';
import { works } from '../data/works';
import heroVideo from '../assets/hero-1080-60fps.mp4';
import heroPoster from '../assets/hero-poster.jpg';

// 小屏或偏好减少动效时，首次渲染就跳过视频下载。
const STILL_QUERY = '(max-width: 768px), (prefers-reduced-motion: reduce)';
const VIDEO_SRC = heroVideo;
const POSTER_SRC = heroPoster;

// 首屏文案按用户要求保持现状（英文签名），仅字族已切为 SF Pro / Inter
const INTRO_WORDS = ['HI,', "I'M"];
const NAME_WORDS = ['QI', 'YU'];

/** 背景视频的暂停状态存在 localStorage，刷新后保持 */
const PAUSE_KEY = 'hero-video-paused';

export default function HomePage() {
  const [params] = useSearchParams();
  const [prefersStill, setPrefersStill] = useState(() => window.matchMedia(STILL_QUERY).matches);
  // 仅用于对照测试，不覆盖用户的播放设置。
  const useStillImage = prefersStill || params.get('still') === '1';
  const [playing, setPlaying] = useState(() => {
    try {
      return localStorage.getItem(PAUSE_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const videoRef = useRef<HTMLVideoElement>(null);

  usePageMeta('祁玉 · 个人作品集', '以代码与智能，重塑数字世界的可能。AI 应用开发、自动化工具与全栈项目。');

  // 小屏省流量、减少动效时不播放视频，都用封面替代
  useEffect(() => {
    const query = window.matchMedia(STILL_QUERY);
    const sync = () => setPrefersStill(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  // 仅手动切换时写入偏好，离开首屏或切换标签页不会覆盖设置。
  const togglePlaying = () => {
    const next = !playing;
    setPlaying(next);
    try {
      localStorage.setItem(PAUSE_KEY, next ? '0' : '1');
    } catch {
      /* 隐私模式下忽略 */
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !playing) return;

    let visible = true;
    const syncPlayback = () => {
      if (document.hidden || !visible) {
        video.pause();
      } else if (video.paused) {
        void video.play().catch(() => {});
      }
    };

    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        syncPlayback();
      },
      // 导航栏遮住的 44px 不计入视频可见区域。
      { rootMargin: '-44px 0px 0px' },
    );
    observer?.observe(video);
    if (!observer) syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      video.pause();
    };
  }, [playing, useStillImage]);

  return (
    <main>
      {/* 首屏 */}
      <section className="relative h-[100svh] w-full overflow-hidden bg-black">
        {useStillImage ? (
          <img
            src={POSTER_SRC}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src={VIDEO_SRC}
            poster={POSTER_SRC}
            muted
            loop
            playsInline
            preload={playing ? 'auto' : 'none'}
            aria-hidden="true"
          />
        )}

        {/* 左侧暗色渐变：保证白字压在视频亮部时仍然可读 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent"
        />

        {/* 前景内容（导航为固定黑条，内容区避开顶部） */}
        <div className="absolute inset-0 flex flex-col justify-center px-8 pb-8 pt-[70px] max-[900px]:px-[18px] max-[900px]:pt-[90px]">
          <div className="flex max-w-[720px] flex-col items-start">
            {/* 眉题 + 名字：HI, I'M 轻小，QI YU 最大最重 */}
            <h1 className="m-0 flex flex-wrap items-baseline gap-[0.32em] uppercase leading-[1.08] text-white">
              {INTRO_WORDS.map((word, i) => (
                <FadeUp
                  immediate
                  key={`${word}-${i}`}
                  as="span"
                  delay={0.15 + i * 0.08}
                  duration={0.7}
                  y={32}
                  className="text-[clamp(14px,1.6vw,18px)] font-normal tracking-[0.08em] text-white/75"
                >
                  {word}
                </FadeUp>
              ))}
              {NAME_WORDS.map((word, i) => (
                <FadeUp
                  immediate
                  key={`${word}-${INTRO_WORDS.length + i}`}
                  as="span"
                  delay={0.15 + (INTRO_WORDS.length + i) * 0.08}
                  duration={0.7}
                  y={32}
                  className="text-[clamp(39px,4.5vw,63px)] font-semibold tracking-[0.01em] text-white"
                >
                  {word}
                </FadeUp>
              ))}
            </h1>

            {/* 副标题（两行，保持现状文案） */}
            <FadeUp
              immediate
              as="p"
              delay={0.9}
              duration={0.7}
              className="mt-6 text-[21px] leading-[1.65] text-white/85"
            >
              Where code meets intelligence
              <br />
              to reshape digital possibilities.
            </FadeUp>

            {/* 首屏入口 */}
            <FadeUp immediate as="div" delay={1.05} duration={0.6} className="mt-10 flex flex-wrap items-center gap-4">
              <Link to="/work" className="btn-primary">
                查看作品
              </Link>
              <a href="#selected" className="text-[15px] text-white/75 transition-colors hover:text-white">
                精选项目 ↓
              </a>
            </FadeUp>
          </div>
        </div>

        {/* 背景视频播放控制 */}
        {!useStillImage && (
          <button
            type="button"
            onClick={togglePlaying}
            aria-label={playing ? '暂停背景视频' : '播放背景视频'}
            aria-pressed={!playing}
            className="absolute bottom-6 right-6 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75"
          >
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M4 2v10M10 2v10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
                <path d="M3.5 1.9v10.2a.6.6 0 0 0 .92.5l8-5.1a.6.6 0 0 0 0-1L4.42 1.4a.6.6 0 0 0-.92.5Z" />
              </svg>
            )}
          </button>
        )}
      </section>

      {/* 第二屏：精选作品 */}
      <section id="selected" className="bg-white px-6 py-24 sm:px-8">
        <div className="mx-auto w-full max-w-[1200px]">
          <FadeUp as="p" className="m-0 text-[14px] font-semibold tracking-[0.22em] text-muted-48">
            SELECTED WORK
          </FadeUp>
          <div className="mt-3 flex items-end justify-between gap-6">
            <FadeUp
              as="h2"
              delay={0.08}
              className="m-0 text-[40px] font-semibold leading-[1.1] tracking-[-0.01em] text-ink"
            >
              精选作品
            </FadeUp>
            <Link
              to="/work"
              className="hidden shrink-0 text-[15px] text-primary transition-opacity hover:opacity-70 sm:block"
            >
              查看全部 →
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {works.slice(0, 3).map((work) => (
              <FadeUp key={work.id} as="div" delay={0.1} duration={0.6} y={24}>
                <Link to={`/work/${work.id}`} className="group flex h-full flex-col">
                  {work.imageHref ? (
                    <img
                      src={assetUrl(work.imageHref)}
                      alt={work.title}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full rounded-[12px] object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] w-full items-center justify-center rounded-[12px] bg-[#e9e9ee]">
                      <span className="text-[13px] text-muted-48">作品截图占位</span>
                    </div>
                  )}
                  <h3 className="mt-4 text-[19px] font-semibold leading-[1.3] text-ink">{work.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-[14px] leading-[1.5] text-muted-48">{work.tagline}</p>
                  {work.tags && work.tags.length > 0 && (
                    <p className="mt-2 text-[12px] text-muted-48/80">{work.tags.join(' · ')}</p>
                  )}
                </Link>
              </FadeUp>
            ))}
          </div>

          <div className="mt-12 sm:hidden">
            <Link to="/work" className="btn-ghost">
              查看全部作品
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
