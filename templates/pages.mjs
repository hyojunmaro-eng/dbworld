/**
 * 페이지 템플릿 — 모든 HTML은 여기서 생성됩니다.
 * 각 함수는 c(컨텍스트: {site, L, lang, other, projects, posts, md})를 받아 HTML 문자열을 반환합니다.
 */
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { kmap } from '../content/kmap.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/* 이미지 파일 내용 해시 (같은 파일명으로 교체해도 브라우저 캐시가 새 이미지를 받도록) */
const fileV = rel => { try { return createHash('md5').update(readFileSync(join(ROOT, rel))).digest('hex').slice(0, 8); } catch { return ''; } };

/* ---------- 헬퍼 ---------- */
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nl2br = s => esc(s).replace(/\n/g, '<br>');
const photo = name => {
  for (const ext of ['jpg', 'webp']) {
    if (existsSync(join(ROOT, 'assets/img/photos', name + '.' + ext))) return `/assets/img/photos/${name}.${ext}`;
  }
  return null;
};
// img 필드 우선, 없으면 slug와 동명의 파일
// ?v=파일해시 — 사진만 교체해도 주소가 바뀌어 브라우저 캐시(7일)와 무관하게 즉시 반영
const bizImg = name => existsSync(join(ROOT, 'assets/img/business', name + '.jpg')) ? `/assets/img/business/${name}.jpg?v=${fileV(`assets/img/business/${name}.jpg`)}` : null;
const projImg = p => {
  for (const name of [p.img, p.slug].filter(Boolean)) {
    // ?v=파일해시 — 사진을 교체하면 주소가 바뀌어 브라우저 캐시(7일)와 무관하게 즉시 반영
    if (existsSync(join(ROOT, 'assets/img/projects', name + '.jpg'))) return `/assets/img/projects/${name}.jpg?v=${fileV(`assets/img/projects/${name}.jpg`)}`;
  }
  return null;
};

const CAT_CLASS = { development: 'c-dev', pm: 'c-pm', cm: 'c-cm', consulting: 'c-con', golf: 'c-golf' };
const initials = name => /[가-힣]/.test(name)
  ? name.replace(/[^0-9A-Za-z가-힣]/g, '').slice(0, 2)
  : name.split(/[\s-]+/).map(w => w[0]).join('').toUpperCase().slice(0, 2);

/* 사업영역 아이콘 (인라인 SVG) */
const ICONS = {
  construction: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M5 42h38"/><path d="M8 42V24l9 6v-6l9 6v-6l9 6V9h6v33"/><path d="M14 36h3M22 36h3M30 36h3"/></svg>',
  development: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M8 42V20l10-7 10 7v22M28 42V14l12-6v34M14 26h4m-4 7h4m16-16h2m-2 7h2m-2 7h2M4 42h40"/></svg>',
  pm: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="10" y="6" width="28" height="36" rx="2"/><path d="M17 14h6m-6 8h6m-6 8h6m8-16h6m-6 8h6m-6 8h6M4 42h40"/></svg>',
  cm: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 42l6-24h24l6 24M12 30h24M24 18V8m-6 4V8h12v4M4 42h40"/></svg>',
  consulting: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="21" cy="21" r="12"/><path d="M30 30l12 12M16 21h10m-5-5v10"/></svg>',
  golf: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 42V8l16 6-16 6M12 42c0-3 5-5 11-5s11 2 11 5"/></svg>',
  materials: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M24 6l16 9v18l-16 9-16-9V15z"/><path d="M24 24l16-9M24 24v18M24 24L8 15"/></svg>',
  'ai-data-center': '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="9" y="5" width="30" height="38" rx="2"/><path d="M9 17.5h30M9 30h30M15 11.5h9M15 24h9M15 36.5h9"/><circle cx="32" cy="11.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="32" cy="24" r="1.6" fill="currentColor" stroke="none"/><circle cx="32" cy="36.5" r="1.6" fill="currentColor" stroke="none"/></svg>',
};

/* AI & 데이터센터 페이지 라인 아이콘 (24 그리드, 선 굵기는 CSS) */
const AI_ICONS = {
  site: '<path d="M12 21.5s-7-6.1-7-11.6a7 7 0 0 1 14 0c0 5.5-7 11.6-7 11.6z"/><circle cx="12" cy="9.8" r="2.6"/>',
  power: '<path d="M13.2 2.5 4.8 13.6h6.6l-.9 7.9 8.7-11.3h-6.7z"/>',
  permitting: '<path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z"/><path d="M14 2.5V8h5.5"/><path d="m8.8 14.6 2.3 2.3 4.3-4.4"/>',
  development: '<path d="M3 21h18"/><path d="M5.5 21v-7.5h4V21M10 21V8.5h4V21M14.5 21V4h4v17"/>',
  delivery: '<circle cx="12" cy="12" r="3.1"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"/><circle cx="12" cy="12" r="6.6"/>',
  commercial: '<path d="m11 17.5 1.8 1.8a1.3 1.3 0 0 0 1.8-1.8"/><path d="m13.8 14.9 2.4 2.4a1.3 1.3 0 0 0 1.8-1.8l-3.9-3.9a2.8 2.8 0 0 0-4 0l-.9.9a1.3 1.3 0 0 1-1.8-1.8l2.9-2.9a5.4 5.4 0 0 1 6.6-.8l.5.3a2 2 0 0 0 1.4.2L21 5"/><path d="m21 4 1 10h-2.2M3 4 2 14l6.4 6.4a1.3 1.3 0 0 0 1.8-1.8M3 5h7.5"/>',
  cloud: '<path d="M17.5 19H8.5a6.5 6.5 0 1 1 6.2-8.5h2.8a4.25 4.25 0 0 1 0 8.5z"/>',
  hyperscale: '<rect x="3" y="3" width="18" height="7" rx="1.6"/><rect x="3" y="14" width="18" height="7" rx="1.6"/><path d="M7 6.5h.01M7 17.5h.01M11 6.5h6M11 17.5h6"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><path d="M12 2.5a14 14 0 0 0 0 19 14 14 0 0 0 0-19M2.5 12h19"/>',
  investor: '<path d="M3 21h18M4.5 21V10.5M9.5 21V10.5M14.5 21V10.5M19.5 21V10.5M2.5 8.5 12 3l9.5 5.5z"/>',
  network: '<circle cx="12" cy="5" r="2.6"/><circle cx="5" cy="19" r="2.6"/><circle cx="19" cy="19" r="2.6"/><path d="M10.8 7.4 6.2 16.6M13.2 7.4l4.6 9.2M7.6 19h8.8"/>',
};
/* LinkedIn 로고 (주소가 비어 있으면 버튼은 보이되 이동하지 않음 — copy.mjs aidc.contact.linkedin 에 입력) */
const LINKEDIN = '<svg class="ai-li" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>';
const aiIcon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AI_ICONS[k] || ''}</svg>`;
/* 페이지 전용 사진 (없으면 null → CSS 그라데이션으로 대체) */
const aiImg = name => existsSync(join(ROOT, 'assets/img/ai', name + '.jpg')) ? `/assets/img/ai/${name}.jpg` : null;

const ARROW = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';

/* ---------- 공통 레이아웃 ---------- */
function layout(c, { title, desc, path, body, cls = '', ogType = 'website', ogImage = '/assets/img/og.jpg' }) {
  const { L, lang, other, site, v = '' } = c;
  const com = site.company[lang];
  const nav = L.nav;
  const url = p => `/${lang}/${p}`;
  const canonical = `${site.baseUrl}/${path.replace(/index\.html$/, '')}`;
  const bare = path.replace(/^(ko|en)\//, '');
  const dd = (items, base) => items.map(([k, label]) => `<li><a href="${url(`${base}/${k}/`)}">${esc(label)}</a></li>`).join('');

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="ko" href="${site.baseUrl}/ko/${bare}">
<link rel="alternate" hreflang="en" href="${site.baseUrl}/en/${bare}">
<link rel="alternate" hreflang="x-default" href="${site.baseUrl}/ko/${bare}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${lang === 'ko' ? 'ko_KR' : 'en_US'}">
<meta property="og:image" content="${site.baseUrl}${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="naver-site-verification" content="ca82b1da4be5955750c4a48ee7f4552de0691e88">
<meta name="twitter:card" content="summary_large_image">${(() => {
    // 첫 화면 배경 사진(히어로/페이지 헤더)을 최우선 선로딩 — 초록 배경만 보이는 시간 최소화
    const m = body.slice(0, 2500).match(/url\('(\/assets\/img\/[^']+)'\)/);
    return m ? `\n<link rel="preload" as="image" href="${m[1]}" fetchpriority="high">` : '';
  })()}
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
<link rel="apple-touch-icon" href="/assets/img/favicon-180.png">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/assets/css/main.css${v ? `?v=${v}` : ''}">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-EFRBM0JKM3"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-EFRBM0JKM3');</script>
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Organization',
    name: com.legalName, url: site.baseUrl, logo: site.baseUrl + '/assets/img/logo.png',
    address: com.address, telephone: com.tel,
  })}</script>
</head>
<body class="${cls}" data-lang="${lang}">
<a class="skip" href="#main">${lang === 'ko' ? '본문 바로가기' : 'Skip to content'}</a>
<header class="gnb" id="gnb">
  <div class="gnb-in">
    <a class="logo" href="${url('')}" aria-label="${esc(com.name)}"><img class="logo-c" src="/assets/img/logo${lang === 'en' ? '-en' : ''}.png" alt="${esc(com.name)}" height="40"><img class="logo-w" src="/assets/img/logo-white${lang === 'en' ? '-en' : ''}.png" alt="" height="40"></a>
    <nav class="nav" aria-label="main">
      <ul class="nav-l1">
        <li><a href="${url('about/overview/')}">${nav.about}</a><ul class="nav-l2">${dd(nav.aboutItems, 'about')}</ul></li>
        <li><a href="${url('business/development/')}">${nav.business}</a><ul class="nav-l2">${dd(nav.businessItems, 'business')}</ul></li>
        <li><a href="${url('projects/')}">${nav.projects}</a><ul class="nav-l2"><li><a href="${url('projects/')}">${lang === 'ko' ? '전체 보기' : 'View All'}</a></li></ul></li>
        <li><a href="${url('ir/finance/')}">${nav.ir}</a><ul class="nav-l2">${nav.irMenu.map(([path, label]) => `<li><a href="${url(path)}">${esc(label)}</a></li>`).join('')}</ul></li>
        <li><a href="${url('esg/policy/')}">${nav.esg}</a><ul class="nav-l2">${nav.esgMenu.map(([path, label]) => `<li><a href="${url(path)}">${esc(label)}</a></li>`).join('')}</ul></li>
        <li><a href="${url('news/')}">${nav.news}</a><ul class="nav-l2">${nav.newsMenu.map(([path, label]) => `<li><a href="${url(path)}">${esc(label)}</a></li>`).join('')}</ul></li>
      </ul>
    </nav>
    <div class="gnb-right">
      <div class="lang" role="button" tabindex="0" title="${esc(L.langSwitchTitle)}">
        <span class="lang-cur">${lang === 'ko' ? FLAG_KR + 'KOR' : FLAG_US + 'ENG'}</span><i class="lang-sep" aria-hidden="true"></i><a class="lang-alt" href="/${other}/${path.replace(/^(ko|en)\//, '')}" title="${esc(L.langSwitchTitle)}" data-langswitch>${lang === 'ko' ? FLAG_US + 'ENG' : FLAG_KR + 'KOR'}</a>
      </div>
      <button class="burger" aria-label="${lang === 'ko' ? '메뉴' : 'Menu'}" aria-expanded="false" aria-controls="mnav" data-burger><span></span><span></span><span></span></button>
    </div>
  </div>
  <div class="mega-bg" aria-hidden="true"></div>
</header>
<div class="mnav" id="mnav" data-mnav hidden>
  <nav aria-label="mobile">
    <details open><summary>${nav.about}</summary><ul>${dd(nav.aboutItems, 'about')}</ul></details>
    <details><summary>${nav.business}</summary><ul>${dd(nav.businessItems, 'business')}</ul></details>
    <a class="mnav-link" href="${url('projects/')}">${nav.projects}</a>
    <details><summary>${nav.ir}</summary><ul>${nav.irMenu.map(([path, label]) => `<li><a href="${url(path)}">${esc(label)}</a></li>`).join('')}</ul></details>
    <details><summary>${nav.esg}</summary><ul>${nav.esgMenu.map(([path, label]) => `<li><a href="${url(path)}">${esc(label)}</a></li>`).join('')}</ul></details>
    <details><summary>${nav.news}</summary><ul>${nav.newsMenu.map(([path, label]) => `<li><a href="${url(path)}">${esc(label)}</a></li>`).join('')}</ul></details>
  </nav>
</div>
<main id="main">
${body}
</main>
<footer class="foot">
  <i class="foot-accent" aria-hidden="true"></i>
  <div class="foot-in">
    <div class="foot-grid">
      <div class="foot-brand">
        <img class="foot-logo" src="/assets/img/logo-white${lang === 'en' ? '-en' : ''}.png" alt="${esc(com.name)}" height="44">
        <nav class="foot-links" aria-label="${lang === 'ko' ? '약관' : 'Policies'}">
          <button type="button" class="foot-privacy" data-privacymodal>${esc(L.legal.privacy.title)}</button>
          <button type="button" data-emailmodal>${esc(L.legal.email.title)}</button>
        </nav>
      </div>
      <dl class="foot-info">
        <div><dt>Address</dt><dd>${esc(com.address)}</dd></div>
        <div><dt>Tel</dt><dd>${esc(com.tel)}</dd></div>
        <div><dt>Fax</dt><dd>${esc(com.fax)}</dd></div>
      </dl>
      <div class="foot-util">
        <div class="fam" data-fam>
          <ul class="fam-list" id="famList" hidden>
            ${site.familySites.map(f => `<li><a href="${f.url}" target="_blank" rel="noopener">${esc(f[lang])}</a></li>`).join('')}
          </ul>
          <button type="button" class="fam-btn" data-famtoggle aria-expanded="false" aria-controls="famList">
            <span>${esc(L.common.familySites)}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          </button>
        </div>
      </div>
    </div>
    <div class="foot-bottom">
      <p class="foot-copy">Copyright © DB World. All Rights Reserved.</p>
    </div>
  </div>
</footer>
<div class="emod emod-wide" id="privacyModal" role="dialog" aria-modal="true" aria-labelledby="pvmTitle" hidden>
  <div class="emod-card">
    <div class="emod-head">
      <h2 id="pvmTitle">${esc(L.legal.privacy.title)}</h2>
      <button type="button" class="emod-x" data-emodclose aria-label="${esc(L.legal.email.close)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>
    <div class="emod-scroll" tabindex="0">
      <div class="legal-doc">
        ${L.legal.privacy.lead.map(p => `<p class="legal-lead">${esc(p)}</p>`).join('')}
        <p class="legal-eff">${esc(L.legal.privacy.effective)}</p>
        ${L.legal.privacy.sections.map(s => `<section class="legal-sec"><h3>${esc(s.t)}</h3>${legalBody(s.body)}</section>`).join('')}
      </div>
    </div>
  </div>
</div>
<div class="emod" id="emailModal" role="dialog" aria-modal="true" aria-labelledby="emodTitle" hidden>
  <div class="emod-card">
    <div class="emod-head">
      <h2 id="emodTitle">${esc(L.legal.email.title)}</h2>
      <button type="button" class="emod-x" data-emodclose aria-label="${esc(L.legal.email.close)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>
    <div class="emod-body">
      <div class="emod-ico" aria-hidden="true">
        <svg viewBox="0 0 64 56" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round">
          <rect x="3" y="7" width="48" height="36" rx="3"/>
          <path d="m3 11 24 17L51 11"/>
          <rect x="40" y="31" width="20" height="16" rx="3" fill="#fff" stroke="#8DC63F"/>
          <path d="M44 31v-4a6 6 0 0 1 12 0v4" stroke="#8DC63F"/>
          <circle cx="50" cy="38" r="2" fill="#8DC63F" stroke="none"/>
        </svg>
      </div>
      <p>${esc(L.legal.email.body)}</p>
    </div>
  </div>
</div>
<button class="totop" data-totop aria-label="${esc(L.common.backTop)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button>
<script src="/assets/js/main.js${v ? `?v=${v}` : ''}" defer></script>
</body>
</html>`;
}

/* 서브페이지 상단 히어로 */
/* 언어 전환용 미니 국기 (사용자 제공 SVG, 원형 크롭) */
const FLAG_KR = `<img class="lang-flag" src="/assets/img/flags/kr.png" alt="" width="17" height="17">`;
const FLAG_US = `<img class="lang-flag" src="/assets/img/flags/us.png" alt="" width="17" height="17">`;

const PHERO_IMG = { about: 'about', business: 'business', projects: 'projects', news: 'news', esg: 'esg', ir: 'ir' };
/* 개인정보 처리방침 본문 렌더 ('- ' 로 시작하는 줄은 목록) */
function legalBody(body) {
  let out = '', list = [];
  const flush = () => { if (list.length) { out += `<ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; list = []; } };
  for (const line of body) {
    if (line.startsWith('- ')) list.push(line.slice(2));
    else { flush(); out += `<p>${esc(line)}</p>`; }
  }
  flush();
  return out;
}

function pageHero(c, { title, crumbs, slogan, sec }) {
  const { L, lang } = c;
  const img = PHERO_IMG[sec]
    ? ` class="phero phero-img" style="background-image:linear-gradient(90deg, rgba(6, 22, 14, .78), rgba(6, 22, 14, .38) 55%, rgba(6, 22, 14, .2)), url('/assets/img/phero/${PHERO_IMG[sec]}.jpg')"`
    : ' class="phero"';
  return `<section${img.startsWith(' class') ? img : ''}>
  <div class="phero-in">
    <nav class="crumbs" aria-label="breadcrumb"><a href="/${lang}/">${L.common.breadcrumbHome}</a>${crumbs.map(([t, href]) =>
      href ? ` <span>/</span> <a href="/${lang}/${href}">${esc(t)}</a>` : ` <span>/</span> <span aria-current="page">${esc(t)}</span>`).join('')}</nav>
    <h1 class="rv">${esc(title)}${slogan ? ` <span class="ttl-slg">/ ${esc(slogan)}</span>` : ''}</h1>
  </div>
  <div class="phero-deco" aria-hidden="true"></div>
</section>`;
}

const sect = (title, sub, extra = '') => `<div class="sect-head rv"><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}${extra}</div>`;

/* 프로젝트 카드 */
function projCard(c, p) {
  const { lang, L } = c;
  const d = p[lang];
  const img = projImg(p);
  const catNames = Object.fromEntries(L.projects.filters);
  return `<a class="pcard rv" href="/${lang}/projects/${p.slug}/" data-cats="${p.cats.join(' ')}" data-city="${esc(p.map.city[lang])}">
    <div class="pcard-media ${CAT_CLASS[p.cats[0]]}">${img ? `<img src="${img}" alt="" loading="lazy">` : `<div class="ph-pattern" aria-hidden="true"><span>${esc(initials(d.name))}</span></div>`}</div>
    <div class="pcard-body">
      <strong>${esc(d.name)}</strong>
      <span>${esc(d.location)}</span>
    </div>
  </a>`;
}

/* 한국 지도 SVG */
// 도시별 라벨 위치(겹침 방지): [dx, dy, anchor]
const MAP_LABELS = {
  '서울': [0, -19, 'middle'], '인천': [-16, 7, 'end'], '성남': [-14, 28, 'end'],
  '광주(경기)': [17, 8, 'start'], '음성': [-16, 12, 'end'], '양양': [16, 1, 'start'],
  '동해안': [16, 8, 'start'], '동해': [16, 24, 'start'], '부산': [17, 8, 'start'],
};
/* 첨부파일 이름: 영문 페이지는 한글 파일명 대신 영문 안내 (name_en 이 있으면 그것) */
const fileLabel = (f, i, n, lang) => {
  if (lang === 'ko') return f.name;
  if (f.name_en) return f.name_en;
  const ext = ((String(f.name).match(/\.([a-z0-9]+)$/i) || [])[1] || 'file').toUpperCase();
  return `${n > 1 ? `Attachment ${i + 1}` : 'Attachment'} (${ext}, in Korean)`;
};
/* 영문 지도용 시·도 이름 */
const PROV_EN = {
  '서울특별시': 'Seoul', '부산광역시': 'Busan', '대구광역시': 'Daegu', '인천광역시': 'Incheon', '광주광역시': 'Gwangju',
  '대전광역시': 'Daejeon', '울산광역시': 'Ulsan', '세종특별자치시': 'Sejong', '경기도': 'Gyeonggi-do', '강원도': 'Gangwon-do',
  '충청북도': 'Chungcheongbuk-do', '충청남도': 'Chungcheongnam-do', '전라북도': 'Jeollabuk-do', '전라남도': 'Jeollanam-do',
  '경상북도': 'Gyeongsangbuk-do', '경상남도': 'Gyeongsangnam-do', '제주특별자치도': 'Jeju',
};
/* 재무정보 기수: '제 37 기' → 영문 '37th FY' */
const periodLabel = (label, lang) => {
  const n = lang === 'en' && (String(label).match(/(\d+)/) || [])[1];
  if (!n) return label;
  const k = +n % 100, suf = k >= 11 && k <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[+n % 10] || 'th');
  return `${n}${suf} FY`;
};
function koreaMap(c) {
  const { projects, lang } = c;
  const byCity = new Map();
  for (const p of projects) {
    const key = p.map.city.ko;
    if (!byCity.has(key)) byCity.set(key, { x: p.map.x, y: p.map.y, n: 0, label: p.map.city[lang] });
    byCity.get(key).n++;
  }
  const pins = [...byCity.entries()].map(([key, v]) => {
    const [dx, dy, anchor] = MAP_LABELS[key] || [12, 4, 'start'];
    return `<g class="map-pin" data-city="${esc(v.label)}" tabindex="0" role="button" aria-label="${esc(v.label)} (${v.n})">
      <circle cx="${v.x}" cy="${v.y}" r="21" class="pin-halo"/>
      <circle cx="${v.x}" cy="${v.y}" r="9" class="pin-dot"/>
      <text x="${v.x + dx}" y="${v.y + dy}" text-anchor="${anchor}">${esc(v.label)} <tspan>${v.n}</tspan></text>
    </g>`;
  }).join('\n');
  const [dkx, dky] = kmap.dokdo;
  return `<svg class="kmap" viewBox="0 0 ${kmap.w} ${kmap.h}" role="group" aria-label="Project map of Korea">
  <defs>
    <linearGradient id="kmap-g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2E9862"/>
      <stop offset="1" stop-color="#155C39"/>
    </linearGradient>
    <filter id="kmap-sh" x="-8%" y="-8%" width="116%" height="116%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#0A2B1A" flood-opacity="0.35"/>
    </filter>
  </defs>
  <g class="kmap-geo" filter="url(#kmap-sh)">
    ${kmap.provinces.map(p => `<path class="kmap-prov" d="${p.d}"><title>${esc(lang === 'ko' ? p.name : PROV_EN[p.name] || p.name)}</title></path>`).join('\n    ')}
    <g class="kmap-dokdo"><circle cx="${dkx - 2.4}" cy="${dky}" r="1.6"/><circle cx="${dkx + 2.4}" cy="${dky - 1}" r="1.3"/></g>
  </g>
  ${pins}
</svg>`;
}

/* ================= 페이지 ================= */

export function home(c) {
  const { L, lang } = c;
  const H = L.home;

  const slides = H.hero.map((s, i) => {
    const img = photo(s.img);
    // 첫 슬라이드만 즉시 로드, 나머지는 첫 화면 표시 후 JS가 로드(data-bg) — 첫 사진 대역폭 확보.
    // 모바일 초점(--mpos)은 두 경우 모두 유지.
    const mpos = s.mpos ? `;--mpos:${s.mpos}` : '';
    const bgAttr = !img ? ''
      : i === 0 ? ` style="background-image:url('${img}')${mpos}"`
      : ` data-bg="url('${img}')"${s.mpos ? ` style="--mpos:${s.mpos}"` : ''}`;
    return `<div class="hero-slide${i === 0 ? ' on' : ''}" data-slide>
      <div class="hero-bg${img ? '' : ' hero-bg-brand'}"${bgAttr}></div>
      <div class="hero-shade"></div>
      <div class="hero-copy">
        <em>${esc(s.eyebrow)}</em>
        <h${i === 0 ? 1 : 2}>${nl2br(s.title)}</h${i === 0 ? 1 : 2}>
        <p>${esc(s.sub)}</p>
      </div>
    </div>`;
  }).join('');

  const areas = L.nav.businessItems.map(([k, name]) => {
    const a = L.business.areas[k];
    return `<a class="acard acard-img rv" href="/${lang}/business/${k}/" style="background-image:url('/assets/img/business/area-${k}.jpg?v=${fileV(`assets/img/business/area-${k}.jpg`)}')">
      <span class="acard-ic">${ICONS[k]}</span>
      <strong>${esc(name)}</strong>
      <p>${esc(a.headline)}</p>
      <span class="acard-go">${ARROW}</span>
    </a>`;
  }).join('');

  return layout(c, {
    title: H.title, desc: H.desc, path: `${lang}/`, cls: 'is-home',
    body: `
<section class="hero" data-hero>
  ${slides}
  <div class="hero-ui">
    <div class="hero-dots">
      ${H.hero.map((_, i) => `<button data-dot="${i}"${i === 0 ? ' class="on"' : ''} aria-label="${lang === 'ko' ? `${i + 1}번째 배너` : `Slide ${i + 1}`}"><i></i></button>`).join('')}
      <button class="hero-play" data-heroplay aria-pressed="false"
        data-label-pause="${lang === 'ko' ? '배너 자동전환 일시정지' : 'Pause banner'}"
        data-label-play="${lang === 'ko' ? '배너 자동전환 재생' : 'Play banner'}"
        aria-label="${lang === 'ko' ? '배너 자동전환 일시정지' : 'Pause banner'}">
        <svg class="ico-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="5" width="3.4" height="14" rx="1"/><rect x="13.6" y="5" width="3.4" height="14" rx="1"/></svg>
        <svg class="ico-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>
      </button>
    </div>
  </div>
</section>

<section class="sec sec-areas">
  <div class="wrap">
    ${sect(H.areasTitle, H.areasSub)}
    <div class="agrid">${areas}</div>
  </div>
</section>`,
  });
}

/* ---------- 회사소개 ---------- */
/* CEO 인사말 줄바꿈: 문장 끝(. ?) 뒤는 항상 줄바꿈, 문장 중간 줄바꿈은 좁은 화면에서 풀어 자연스럽게 이어지게 */
const ceoLines = s => esc(s).split('\n').map((line, i, arr) => i === arr.length - 1 ? line : line + (/[.?!]$/.test(line) ? '<br>' : ' <br class="ceo-lb">')).join('');

export function aboutCeo(c) {
  const { L, lang } = c;
  const A = L.about.ceo;
  return layout(c, {
    title: A.docTitle, desc: A.headline.replace(/\n/g, ' '), path: `${lang}/about/ceo/`,
    body: pageHero(c, { sec: 'about', title: A.title, crumbs: [[L.nav.about, 'about/overview/'], [A.title]] }) + `
<section class="sec"><div class="wrap ceo">
  <div class="ceo-head rv">
    <h2>${nl2br(A.headline)}</h2>
    <figure class="ceo-photo"><img src="/assets/img/photos/ceo.webp?v=${fileV('assets/img/photos/ceo.webp')}" width="800" height="1000" alt="${esc(A.sign)} ${esc(A.signName.replace(/ /g, ''))}"></figure>
  </div>
  <div class="ceo-body">
    ${A.body.map(p => `<p class="rv">${ceoLines(p)}</p>`).join('')}
    <p class="ceo-sign rv">${esc(A.sign)} <strong>${esc(A.signName)}</strong></p>
  </div>
</div></section>`,
  });
}

export function aboutOverview(c) {
  const { L, lang } = c;
  const O = L.about.overview;
  const V = L.about.vision;
  return layout(c, {
    title: O.docTitle, desc: O.paras[0], path: `${lang}/about/overview/`,
    body: pageHero(c, { sec: 'about', title: O.title, crumbs: [[L.nav.about, 'about/overview/'], [O.title]] }) + `
<section class="sec"><div class="wrap">
  <div class="ovw-intro">
    <div class="ovw-copy">
      <h2>${nl2br(O.headTop)}<br><em>${esc(O.headAccent)}</em><br><strong>${esc(O.headName)}</strong></h2>
      ${O.paras.map(t => `<p>${esc(t)}</p>`).join('')}
    </div>
    <figure class="ovw-photo"><img src="/assets/img/photos/overview-tower.jpg" alt="${lang === 'ko' ? 'DB금융센터' : 'DB Financial Center'}" loading="lazy"></figure>
  </div>

  <h3 class="ovw-h3">${esc(O.factsTitle)}</h3>
  <dl class="ovw-facts">
    ${O.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
  </dl>

  <div class="ovw-vis">
    <div class="vis-values">
      <em class="rv">${esc(V.valuesLabel)}</em>
      <div class="vgrid">
        ${V.values.map(([tt, ss, dd]) => `<div class="vcard rv"><strong>${esc(tt)}</strong>${ss ? `<em>${esc(ss)}</em>` : ''}<p>${esc(dd)}</p></div>`).join('')}
      </div>
    </div>
    <div class="vis-block vis-vision rv"><em>${esc(V.visionLabel)}</em><h2>${nl2br(V.vision)}</h2><p>${esc(V.visionSub)}</p></div>
  </div>
</div></section>`,
  });
}

export function aboutHistory(c) {
  const { L, lang } = c;
  const H = L.about.history;
  return layout(c, {
    title: H.docTitle, desc: H.intro, path: `${lang}/about/history/`,
    body: pageHero(c, { sec: 'about', title: H.title, crumbs: [[L.nav.about, 'about/overview/'], [H.title]] }) + `
<section class="sec"><div class="wrap">
  <p class="lead rv">${esc(H.intro)}</p>
  <div class="tl">
    ${H.eras.map(era => `
    <div class="tl-era rv">
      <div class="tl-side"><strong>${esc(era.era)}</strong><span>${esc(era.label)}</span></div>
      <ul class="tl-items">
        ${era.items.map(([d, t]) => `<li class="rv"><time>${esc(d)}</time><p>${esc(t)}</p></li>`).join('')}
      </ul>
    </div>`).join('')}
  </div>
  <div class="roots rv"><strong>${esc(H.rootsTitle)}</strong><p>${esc(H.roots)}</p></div>
</div></section>`,
  });
}

export function aboutCi(c) {
  const { L, lang } = c;
  const CI = L.about.ci;
  return layout(c, {
    title: CI.docTitle, desc: CI.intro, path: `${lang}/about/ci/`,
    body: pageHero(c, { sec: 'news', title: CI.title, crumbs: [[L.nav.news, 'news/'], [CI.title]] }) + `
<section class="sec"><div class="wrap">
  <div class="ci-logo rv"><img src="/assets/img/logo${lang === 'en' ? '-en' : ''}.png" alt="DB WORLD" width="285"></div>
  <p class="lead rv">${esc(CI.intro)}</p>
  <h3 class="rv">${esc(CI.symbolTitle)}</h3>
  <div class="ci-symbol rv">
    <div class="ci-symbol-visual" aria-hidden="true"><img src="/assets/img/symbol.png" alt="" width="169" height="214"></div>
    <div class="ci-symbol-text">
      <h4>${nl2br(CI.symbolHeadline)}</h4>
      ${CI.symbolBody.map(t => `<p>${esc(t)}</p>`).join('')}
      <div class="ci-meanings">
        ${CI.symbolMeanings.map(([n, sub, hex, d]) => `<div class="ci-meaning"><i style="background:${hex}"></i><div><strong>${esc(n)}${sub ? ` <em>${esc(sub)}</em>` : ''}</strong><span>${esc(d)}</span></div></div>`).join('')}
      </div>
      <p class="ci-symbol-note">${esc(CI.symbolNote)}</p>
    </div>
  </div>
  <h3 class="rv">${esc(CI.colorsTitle)}</h3>
  <div class="ci-colors">
    ${CI.colors.map(([n, hex, d]) => `<div class="ci-swatch rv"><span style="background:${hex}"></span><strong>${esc(n)}</strong><em>${hex}</em><p>${esc(d)}</p></div>`).join('')}
  </div>
  <h3 class="rv">${lang === 'ko' ? '그라디언트' : 'Gradients'}</h3>
  <div class="ci-grads rv" aria-hidden="true">
    <div><span style="background:linear-gradient(135deg,#F47920,#C9252C)"></span><em>DB Red Gradient</em><i>#F47920 → #C9252C</i></div>
    <div><span style="background:linear-gradient(135deg,#8DC63F,#009559)"></span><em>DB Green Gradient</em><i>#8DC63F → #009559</i></div>
    <div><span style="background:linear-gradient(135deg,#14B1E7,#0061AF)"></span><em>DB Blue Gradient</em><i>#14B1E7 → #0061AF</i></div>
  </div>
  <h3 class="rv">${esc(CI.usageTitle)}</h3>
  <ul class="ci-usage rv">${CI.usage.map(u => `<li>${esc(u)}</li>`).join('')}</ul>
  <a class="btn-line rv" href="https://ci.dbgroup.co.kr" target="_blank" rel="noopener">${esc(CI.guideLink)} ${ARROW}</a>
</div></section>`,
  });
}

export function aboutGroup(c) {
  const { L, lang } = c;
  const G = L.about.group;
  // 계열사명 자동 강조
  const NAMES = ['DB손해보험', 'DB생명', 'DB증권', 'DB자산운용', 'DB저축은행', 'DB캐피탈', 'DB하이텍', 'DB글로벌칩', 'DB Inc.', 'DB메탈', 'DB월드', 'DB커뮤니케이션즈',
    'DB Insurance', 'DB Life', 'DB Securities', 'DB Asset Management', 'DB Savings Bank', 'DB Capital', 'DB HiTek', 'DB GlobalChip', 'DB Metal', 'DB World', 'DB Communications'];
  const emph = t => NAMES.reduce((acc, n) => acc.split(esc(n)).join(`<strong>${esc(n)}</strong>`), esc(t));
  return layout(c, {
    title: G.docTitle, desc: G.sections[0].paras[0], path: `${lang}/about/group/`,
    body: pageHero(c, { sec: 'about', title: G.title, crumbs: [[L.nav.about, 'about/overview/'], [G.title]] }) + `
<section class="sec"><div class="wrap">
  <figure class="grp-banner"><img src="/assets/img/group/banner-bg.webp" alt="" width="1200" height="520"><figcaption class="grp-banner-copy"><strong>${nl2br(G.bannerTitle)}</strong><span>${esc(G.bannerSub)}</span></figcaption></figure>

  ${G.sections.map(sec => `
  <div class="grp-sec">
    <div class="grp-label"><strong>${esc(sec.label)}</strong><span>${esc(sec.sublabel)}</span></div>
    <div class="grp-body">
      ${sec.paras.map(t => `<p>${esc(t)}</p>`).join('')}
      ${sec.closing ? `<p class="grp-closing">${esc(sec.closing)}</p>` : ''}
    </div>
  </div>`).join('')}

  <div class="grp-biz">
    <em class="ad-eyebrow">${esc(G.bizEyebrow)}</em>
    <h2>${esc(G.bizTitle)}</h2>
    ${G.bizGroups.map(g => `
    <div class="grp-biz-row">
      <figure><img src="/assets/img/group/${g.img}.png" alt="" loading="lazy"></figure>
      <div><h3>${esc(g.name)}</h3><p>${emph(g.body)}</p></div>
    </div>`).join('')}
  </div>
  ${groupPhilosophy(G.phil)}
</div></section>`,
  });
}

/* DB그룹 경영이념체계 — 경영이념 → 핵심가치 → 행동원칙.
   사진은 선택: assets/img/group/ 에 phil.jpg(경영이념 배경), value-1~3.jpg(핵심가치)를 넣으면 자동으로 나타난다 */
const grpPhoto = name => existsSync(join(ROOT, 'assets/img/group', name)) ? `/assets/img/group/${name}?v=${fileV(`assets/img/group/${name}`)}` : null;
function groupPhilosophy(P) {
  const bg = grpPhoto('phil.jpg');
  return `
  <div class="phil" id="philosophy">
    <div class="phil-head rv"><em class="ad-eyebrow">${esc(P.eyebrow)}</em><h2>${esc(P.title)}</h2></div>
    <div class="phil-statement rv${bg ? ' has-bg' : ''}"${bg ? ` style="background-image:url('${bg}')"` : ''}>
      <span class="phil-label">${esc(P.philLabel)}</span>
      <p class="phil-quote">${nl2br(P.philStatement)}</p>
      ${P.philEn ? `<p class="phil-en">${esc(P.philEn)}</p>` : ''}
      <p class="phil-desc">${esc(P.philDesc)}</p>
    </div>
    <div class="phil-block">
      <h3 class="phil-sub rv">${esc(P.valuesLabel)}</h3>
      <ol class="phil-values">
        ${P.values.map(([k, en, d], i) => { const img = grpPhoto(`value-${i + 1}.jpg`); return `<li class="rv">${img ? `<img src="${img}" alt="" loading="lazy">` : ''}<span class="eth-no">${String(i + 1).padStart(2, '0')}</span><strong>${esc(k)}</strong>${en ? `<em>${esc(en)}</em>` : ''}<p>${esc(d)}</p></li>`; }).join('')}
      </ol>
    </div>
    <div class="phil-block">
      <h3 class="phil-sub rv">${esc(P.principlesLabel)}</h3>
      <div class="phil-principles">
        ${P.principles.map(g => `<div class="phil-col rv">
          <div class="phil-col-head"><strong>${esc(g.title)}</strong><span>${esc(g.sub)}</span></div>
          <ul>${g.items.map(([k, d]) => `<li><strong>${esc(k)}</strong><p>${esc(d)}</p></li>`).join('')}</ul>
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}

export function aboutLocation(c) {
  const { L, lang } = c;
  const Lo = L.about.location;
  // 본사 지도: 국문은 카카오 지도퍼가기(사용자 발급 키), 영문은 구글(카카오는 한국어 라벨만 지원)
  const KAKAO_RM = { ts: '1790994260513', key: '2mpwamx5jdf' };
  const kakaoScripts = lang === 'ko' ? `
<script charset="UTF-8" class="daum_roughmap_loader_script" src="https://t1.kakaocdn.net/kakaomapweb/roughmap/loader/prod/roughmapLoader.js"></script>
<script charset="UTF-8">
(function () {
  var box = document.getElementById('daumRoughmapContainer${KAKAO_RM.ts}');
  if (!box || typeof daum === 'undefined' || !daum.roughmap) return;
  var w = Math.round(box.parentElement.clientWidth || 640);
  var h = Math.max(320, Math.min(480, Math.round(w * 10 / 16)));
  new daum.roughmap.Lander({ timestamp: '${KAKAO_RM.ts}', key: '${KAKAO_RM.key}', mapWidth: String(w), mapHeight: String(h) }).render();
})();
</script>` : '';
  return layout(c, {
    title: Lo.docTitle, desc: Lo.tabs[0].addr, path: `${lang}/about/location/`,
    body: pageHero(c, { sec: 'about', title: Lo.title, crumbs: [[L.nav.about, 'about/overview/'], [Lo.title]] }) + `
<section class="sec"><div class="wrap">
  ${Lo.tabs.length > 1 ? `<div class="loc-tabs" role="tablist">
    ${Lo.tabs.map((t, i) => `<button role="tab" id="loctab-${i}" aria-controls="locpanel-${i}" aria-selected="${i === 0}" data-loctab="${i}" ${i === 0 ? 'class="on"' : ''}>${esc(t.name)}</button>`).join('')}
  </div>` : ''}
  ${Lo.tabs.map((t, i) => `
  <div class="loc-panel${i === 0 ? ' on' : ''}" id="locpanel-${i}" role="tabpanel" aria-labelledby="loctab-${i}" data-locpanel="${i}">
    ${lang === 'ko' && i === 0 ? `<div class="loc-map loc-map--kakao">
      <div id="daumRoughmapContainer${KAKAO_RM.ts}" class="root_daum_roughmap root_daum_roughmap_landing"></div>
    </div>` : `<div class="loc-map">
      <iframe src="https://maps.google.com/maps?q=${encodeURIComponent(t.mapQuery)}&z=16&hl=${lang}&output=embed" title="${esc(t.name)} map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
    </div>`}
    <div class="loc-info">
      <h3>${esc(t.name)}</h3>
      <p class="loc-addr">${esc(t.addr)}</p>
      <dl>${t.transit.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <div class="loc-btns">
        <a class="btn-line" href="https://map.kakao.com/?q=${encodeURIComponent(t.mapQuery)}" target="_blank" rel="noopener">${esc(Lo.mapBtnKakao)}</a>
        <a class="btn-line" href="https://map.naver.com/p/search/${encodeURIComponent(t.mapQuery)}" target="_blank" rel="noopener">${esc(Lo.mapBtnNaver)}</a>
      </div>
    </div>
  </div>`).join('')}
</div></section>${kakaoScripts}`,
  });
}

/* ---------- 사업영역 ---------- */
/* 부동산 Life Cycle 섹션 (부동산 개발 페이지 하단에 배치) */
function businessCycle(c) {
  const { L, lang } = c;
  const B = L.business;
  return `
<section class="sec sec-cycle"><div class="wrap">
  <div class="biz-intro rv"><h2>${nl2br(B.introTitle)}</h2><p>${esc(B.introSub)}</p></div>
  <div class="cycle rv" aria-label="${esc(B.cycleTitle)}">
    <div class="cycle-center"><span>Real Estate</span><strong>Life Cycle</strong></div>
    ${B.cycleSteps.map(([en, ko, d, slug], i) => `
    <a class="cycle-node n${i}" href="/${lang}/business/${slug}/">
      <em>${esc(en)}</em><strong>${esc(ko)}</strong><p>${esc(d)}</p>
    </a>`).join('')}
    <svg class="cycle-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="100"/></svg>
  </div>
</div></section>`;
}

/* 부동산 개발: 도심개발/지역개발/도시계획 탭 페이지 (기존 사이트 구성 계승) */
/* 사업영역 사진 카드 — 사업실적 상세가 있으면 링크, 없으면 카드만 (제원: 값 배열 또는 [항목, 값] 쌍) */
function devCard(c, a, it) {
  const { lang } = c;
  const tag = it.slug ? `a class="devcard2" href="/${lang}/projects/${it.slug}/"` : 'div class="devcard2"';
  const specs = it.specs.map((s, si) => Array.isArray(s) ? s : [a.specLabels[si], s]);
  return `
          <${tag}>
            ${bizImg(it.img) ? `<img src="${bizImg(it.img)}" alt="" loading="lazy">` : `<span class="ph-pattern" aria-hidden="true"><span>${esc(initials(it.name))}</span></span>`}
            <span class="devcard2-info">
              <strong>${esc(it.name)}</strong>
              ${specs.length ? `<span class="devcard2-specs">${specs.map(([k, s]) => `<span><b>${esc(k)}</b>${esc(s)}</span>`).join('')}</span>` : ''}
            </span>
          </${it.slug ? 'a' : 'div'}>`;
}

function businessDevTabs(c, a) {
  const { lang, v } = c;
  const multi = a.tabs.length > 1;
  return `
  ${multi ? `<div class="dev-tabs" role="tablist" aria-label="${esc(a.name)}">
    ${a.tabs.map((t, i) => `<button role="tab" id="devtab-${i}" aria-controls="devpanel-${i}" aria-selected="${i === 0}" data-devtab="${i}"${t.id ? ` data-tabid="${esc(t.id)}"` : ''} ${i === 0 ? 'class="on"' : ''}>${esc(t.name)}</button>`).join('')}
  </div>` : ''}
  ${a.tabs.map((t, i) => `
  <div class="dev-panel${i === 0 ? ' on' : ''}${t.landscape ? ' landscape' : ''}${a.groupRows ? ' grouped' : ''}" id="devpanel-${i}" ${multi ? `role="tabpanel" aria-labelledby="devtab-${i}"` : ''} data-devpanel="${i}">
    ${t.head ? `<div class="dev-head${multi ? '' : ' solo'}">
      <h3>${esc(t.head[0])}<em>${esc(t.head[1])}</em>${esc(t.head[2])}</h3>
      ${t.note ? `<p class="dev-note">${esc(t.note)}</p>` : ''}
    </div>` : ''}
    ${t.fields ? `<div class="dev-row">
      <h4 class="dev-lb">${esc(a.fieldsLabel)}</h4>
      <div class="dev-body">
        <ul class="dev-fields" role="list">${t.fields.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        ${t.fieldNotes ? `<dl class="dev-fnotes">${t.fieldNotes.map(([k, d]) => `<div><dt>${esc(k)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>` : ''}
      </div>
    </div>` : ''}
    ${(a.groupRows ? t.groups.map(g => [g.name, g.items]) : [[a.worksLabel, t.groups.flatMap(g => g.items)]]).map(([label, items]) => `
    <div class="dev-row">
      <h4 class="dev-lb">${esc(label)}</h4>
      <div class="dev-body">
        <div class="devgrid2">${items.map(it => devCard(c, a, it)).join('')}
        </div>
      </div>
    </div>`).join('')}
  </div>`).join('')}`;
}

export function businessDetail(c, key) {
  const { L, lang, projects } = c;
  const a = L.business.areas[key];
  const related = projects.filter(p => p.cats.includes(a.projectFilter));
  const relatedHtml = related.length ? `
  <h3 class="rv">${esc(L.common.related)}</h3>
  <div class="pgrid">${related.map(p => projCard(c, p)).join('')}</div>` : '';

  const facts = a.facts ? `<dl class="facts rv">${a.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${nl2br(v)}</dd></div>`).join('')}</dl>` : '';
  const tour = a.tournaments ? `<div class="callout rv"><p>${esc(a.tournaments)}</p></div>` : '';
  const golfBtn = a.reserveBtn ? `<a class="btn-solid rv" href="https://www.rainbowhills.co.kr" target="_blank" rel="noopener">${esc(a.reserveBtn)} ${ARROW}</a>` : '';
  const matBtn = a.siteBtn ? `<a class="btn-solid rv" href="https://dbmetal.co" target="_blank" rel="noopener">${esc(a.siteBtn)} ${ARROW}</a>` : '';
  const heroImg = a.tabs ? null : key === 'golf' ? photo('golf-rainbowhills') : null;

  return layout(c, {
    title: `${a.name} | ${c.site.company[lang].name}`, desc: a.desc, path: `${lang}/business/${key}/`,
    body: pageHero(c, { sec: 'business', title: a.name, slogan: a.slogan, crumbs: [[L.business.pageTitle, 'business/development/'], [a.name]] }) + `
<section class="sec"><div class="wrap">
  ${a.tabs
    ? `<div class="biz-head biz-head-tabs rv"><em>${esc(a.en)}</em><p class="lead">${esc(a.desc)}</p></div>`
    : `<div class="biz-head rv"><em>${esc(a.en)}</em><h2>${esc(a.headline)}</h2><p class="lead">${esc(a.desc)}</p></div>`}
  ${heroImg ? `<figure class="biz-photo rv"><img src="${heroImg}" alt="${esc(a.name)}"></figure>` : ''}
  ${facts}
  ${a.tabs ? businessDevTabs(c, a) : ''}
  ${a.subAreas ? `<div class="sub-areas">${a.subAreas.map(([t, d]) => `<div class="subcard rv"><strong>${esc(t)}</strong><p>${esc(d)}</p></div>`).join('')}</div>` : ''}
  ${tour}
  ${golfBtn}${matBtn}
  ${a.tabs ? '' : relatedHtml}
</div></section>` + (key === 'development' ? businessCycle(c) : ''),
  });
}

/* ---------- 사업영역: AI & 데이터센터 (단일 스크롤 페이지, 투명 헤더) ---------- */
export function businessAiDc(c) {
  const { L, lang, site } = c;
  const A = L.aidc;
  const name = L.business.areas['ai-data-center'].name;
  const com = site.company[lang];
  const T = A.contact;
  const lines = s => s.split('\n').map(esc).join('<br>');
  const bg = (img, cls) => img ? `<img class="${cls}" src="${img}" alt="" decoding="async"${cls === 'ai-hero-img' ? ' fetchpriority="high"' : ' loading="lazy"'}>` : '';
  const flowChips = (items, cls) => `<ul class="ai-chips ${cls}">${items.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const mailto = T.email ? `mailto:${T.email}${T.emailSubject ? `?subject=${encodeURIComponent(T.emailSubject)}` : ''}` : '';
  // 담당 이메일이 있으면 이메일(+LinkedIn), 없을 때만 대표전화·주소로 대체
  const contactRows = [
    T.email && [T.labels.email, `<a href="${esc(mailto)}">${esc(T.email)}</a>`],
    T.linkedin && [T.labels.linkedin, `<a href="${esc(T.linkedin)}" target="_blank" rel="noopener">${esc(T.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`],
    !T.email && [T.labels.tel, `<a href="tel:${esc(com.tel.replace(/[^+\d]/g, ''))}">${esc(com.tel)}</a>`],
    !T.email && [T.labels.address, esc(com.address)],
  ].filter(Boolean);

  return layout(c, {
    title: A.docTitle, desc: A.desc, path: `${lang}/business/ai-data-center/`, cls: 'gnb-clear ai-page',
    ogImage: aiImg('og') || undefined,
    body: `
<section class="ai-hero">
  ${bg(aiImg('hero'), 'ai-hero-img')}
  <div class="ai-hero-shade" aria-hidden="true"></div>
  <div class="ai-hero-in">
    <nav class="crumbs" aria-label="breadcrumb"><a href="/${lang}/">${L.common.breadcrumbHome}</a> <span>/</span> <a href="/${lang}/business/development/">${esc(L.business.pageTitle)}</a> <span>/</span> <span aria-current="page">${esc(name)}</span></nav>
    <p class="ai-eyebrow">${esc(A.hero.eyebrow)}</p>
    <h1>${lines(A.hero.title)}</h1>
    <p class="ai-hero-sub">${esc(A.hero.sub)}</p>
    <a class="ai-btn" href="#contact">${esc(A.hero.cta)} ${ARROW}</a>
  </div>
  <ol class="ai-pillars" aria-label="${esc(A.what.eyebrow)}">
    ${A.how.caps.map((t, i) => `<li><em>${String(i + 1).padStart(2, '0')}</em>${esc(t)}</li>`).join('')}
  </ol>
</section>

<nav class="ai-lnav" aria-label="${esc(A.lnavLabel)}" data-ailnav>
  <div class="ai-lnav-in">${A.lnav.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('')}</div>
</nav>

<section class="ai-sec ai-why" id="why">
  <div class="wrap">
    <div class="ai-why-top">
      <div>
        <p class="ai-eyebrow">${esc(A.why.eyebrow)}</p>
        <h2>${lines(A.why.title)}</h2>
      </div>
      <div class="ai-why-body">${A.why.body.map(p => `<p>${esc(p)}</p>`).join('')}</div>
    </div>
    <ol class="ai-steps">
      ${A.why.steps.map(([label, t], i) => `<li class="ai-step s${i + 1}">
        ${aiImg(`why-${i + 1}`) ? `<img src="${aiImg(`why-${i + 1}`)}" alt="" loading="lazy">` : ''}
        <div class="ai-step-cap"><em>${String(i + 1).padStart(2, '0')} · ${esc(label)}</em><strong>${lines(t)}</strong></div>
      </li>`).join('')}
    </ol>
  </div>
</section>

<section class="ai-sec ai-what" id="what">
  <div class="wrap">
    <div class="ai-head">
      <p class="ai-eyebrow">${esc(A.what.eyebrow)}</p>
      <h2>${lines(A.what.title)}</h2>
    </div>
    <ol class="ai-caps">
      ${A.what.items.map(([ic, t, d, tag], i) => `<li>
        <div class="ai-cap-top"><span class="ai-cap-ic">${aiIcon(ic)}</span><span class="ai-cap-no">${String(i + 1).padStart(2, '0')}</span></div>
        ${tag ? `<em class="ai-cap-tag">${esc(tag)}</em>` : ''}
        <strong>${esc(t)}</strong>
        <p>${esc(d)}</p>
      </li>`).join('')}
    </ol>
  </div>
</section>

<section class="ai-sec ai-how" id="how">
  ${bg(aiImg('how'), 'ai-how-img')}
  <div class="wrap ai-how-grid">
    <div class="ai-how-copy">
      <p class="ai-eyebrow">${esc(A.how.eyebrow)}</p>
      <h2>${lines(A.how.title)}</h2>
      ${A.how.body.map(p => `<p>${esc(p)}</p>`).join('')}
    </div>
    <div class="ai-flow">
      <div class="ai-flow-req">
        ${flowChips(A.how.clients, 'ai-chips-clients')}
        <span class="ai-flow-label">${esc(A.how.req)}</span>
      </div>
      <i class="ai-flow-link" aria-hidden="true"></i>
      <div class="ai-flow-core">
        <img src="/assets/img/logo-white${lang === 'en' ? '-en' : ''}.png" alt="${esc(com.name)}" height="34">
        <span>${esc(A.how.core)}</span>
      </div>
      <i class="ai-flow-link" aria-hidden="true"></i>
      ${flowChips(A.how.caps, 'ai-chips-caps')}
      <i class="ai-flow-link" aria-hidden="true"></i>
      ${flowChips(A.how.partners, 'ai-chips-partners')}
    </div>
    <p class="ai-how-note">${esc(A.how.note)}</p>
  </div>
</section>

<section class="ai-sec ai-partner" id="partners">
  <div class="wrap">
    <div class="ai-head ai-head-split">
      <div>
        <p class="ai-eyebrow">${esc(A.partner.eyebrow)}</p>
        <h2>${lines(A.partner.title)}</h2>
      </div>
      <p>${esc(A.partner.body)}</p>
    </div>
    <ul class="ai-partners">
      ${A.partner.items.map(([ic, t]) => `<li><span class="ai-partner-ic">${aiIcon(ic)}</span><strong>${esc(t)}</strong></li>`).join('')}
    </ul>
  </div>
</section>

<section class="ai-contact" id="contact">
  ${bg(aiImg('contact'), 'ai-contact-img')}
  <div class="ai-contact-shade" aria-hidden="true"></div>
  <div class="wrap ai-contact-grid">
    <div class="ai-contact-copy">
      <p class="ai-eyebrow">${esc(T.eyebrow)}</p>
      <h2>${lines(T.title)}</h2>
      <p class="ai-contact-sub">${esc(T.sub)}</p>
    </div>
    <div class="ai-contact-card">
      <h3>${esc(T.team)}</h3>
      <dl>${contactRows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div class="ai-contact-btns">
        ${T.email ? `<a class="ai-btn" href="${esc(mailto)}">${esc(T.emailBtn)} ${ARROW}</a>` : ''}
        ${T.linkedin
          ? `<a class="ai-btn ai-btn-line" href="${esc(T.linkedin)}" target="_blank" rel="noopener">${LINKEDIN}${esc(T.linkedinBtn)}</a>`
          : `<span class="ai-btn ai-btn-line is-soon" role="link" aria-disabled="true" title="${esc(T.linkedinSoon)}">${LINKEDIN}${esc(T.linkedinBtn)}</span>`}
      </div>
    </div>
  </div>
</section>`,
  });
}

/* ---------- 사업실적 ---------- */
export function projectsIndex(c) {
  const { L, lang, projects } = c;
  const P = L.projects;
  return layout(c, {
    title: P.docTitle, desc: P.intro, path: `${lang}/projects/`,
    body: pageHero(c, { sec: 'projects', title: P.title, crumbs: [[P.title]] }) + `
<section class="sec"><div class="wrap">
  <div class="proj-layout">
    <aside class="proj-map rv">
      <h3>${esc(P.mapTitle)}</h3>
      <p>${esc(P.mapSub)}</p>
      ${koreaMap(c)}
      <button class="btn-line btn-reset" data-mapreset hidden>${esc(P.filterAll)} ${ARROW}</button>
    </aside>
    <div class="proj-main">
      <div class="pgrid" data-pgrid>
        ${projects.map(p => projCard(c, p)).join('')}
      </div>
      <p class="noresult" data-noresult hidden>${esc(L.common.noResult)}</p>
    </div>
  </div>
</div></section>`,
  });
}

export function projectDetail(c, p) {
  const { L, lang, projects } = c;
  const d = p[lang];
  const P = L.projects;
  const img = projImg(p);
  const idx = projects.indexOf(p);
  const prev = projects[idx - 1], next = projects[idx + 1];
  const catNames = Object.fromEntries(P.filters);
  return layout(c, {
    title: `${d.name} | ${c.site.company[lang].name}`, desc: d.desc.split('\n\n')[0], path: `${lang}/projects/${p.slug}/`,
    body: pageHero(c, { sec: 'projects', title: d.name, crumbs: [[P.title, 'projects/'], [d.name]] }) + `
<section class="sec"><div class="wrap">
  <div class="pd-media ${CAT_CLASS[p.cats[0]]} rv">${img ? `<img src="${img}" alt="${esc(d.name)}">` : `<div class="ph-pattern big" aria-hidden="true"><span>${esc(initials(d.name))}</span></div>`}</div>
  <div class="pd-grid">
    <dl class="facts rv">
      <div><dt>${esc(P.specLabels.location)}</dt><dd>${esc(d.location)}</dd></div>
      <div><dt>${esc(P.specLabels.scale)}</dt><dd>${esc(d.scale)}</dd></div>
      <div><dt>${esc(P.specLabels.area)}</dt><dd>${esc(d.area)}</dd></div>
      <div><dt>${esc(P.specLabels.status)}</dt><dd>${esc(d.completed)}</dd></div>
      ${(d.extra || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${nl2br(v)}</dd></div>`).join('')}
    </dl>
    <div class="pd-desc rv">${d.desc.split('\n\n').map(t => `<p>${esc(t)}</p>`).join('')}</div>
  </div>
  <nav class="pn rv">
    ${prev ? `<a class="pn-prev" href="/${lang}/projects/${prev.slug}/"><span>${esc(L.common.prev)}</span><strong>${esc(prev[lang].name)}</strong></a>` : '<span></span>'}
    <a class="btn-line" href="/${lang}/projects/">${esc(L.common.list)}</a>
    ${next ? `<a class="pn-next" href="/${lang}/projects/${next.slug}/"><span>${esc(L.common.next)}</span><strong>${esc(next[lang].name)}</strong></a>` : '<span></span>'}
  </nav>
</div></section>`,
  });
}

/* ---------- 홍보센터 ---------- */
export function newsList(c, { cat, page, nPages, items }) {
  const { L, lang } = c;
  const N = L.news;
  const catNames = N.catNames;
  const base = cat === 'all' ? `/${lang}/news/` : `/${lang}/news/category/${cat}/`;
  const pageUrl = i => i === 1 ? base : `${base}page/${i}/`;
  const pageSuffix = page > 1 ? (lang === 'ko' ? ` (${page}페이지)` : ` (page ${page})`) : '';
  const title = (cat === 'all' ? N.title : `${catNames[cat]} | ${N.title}`) + pageSuffix;
  return layout(c, {
    title: `${title} | ${c.site.company[lang].name}`, desc: N.intro, path: pageUrl(page).slice(1),
    body: pageHero(c, { sec: 'news', title: N.title, crumbs: cat === 'all' ? [[N.title]] : [[N.title, 'news/'], [catNames[cat]]] }) + `
<section class="sec"><div class="wrap">
  <div class="news-head rv">
    <div class="filters" role="group">
      ${L.nav.newsCats.filter(([k]) => k === 'all' || k === cat || c.posts.some(p => p.category === k)).map(([k, n]) => { /* 글이 없는 분류 탭은 숨김 — 글이 생기면 자동 노출 */
        const href = k === 'all' ? `/${lang}/news/` : `/${lang}/news/category/${k}/`;
        return `<a class="${k === cat ? 'on' : ''}" href="${href}">${esc(n)}</a>`;
      }).join('')}
    </div>
    <div class="search"><input type="search" placeholder="${esc(L.common.searchPlaceholder)}" data-search aria-label="${esc(L.common.search)}"></div>
  </div>
  <ul class="board" data-board>
    ${items.length ? items.map(p => `<li class="rv${p.pinned ? ' pinned' : ''}"><a href="/${lang}/news/${p.slug}/">
      <em class="chip">${esc(catNames[p.category] || p.category)}</em>
      <strong>${esc(lang === 'ko' ? p.title : p.title_en)}</strong>
      <time datetime="${p.date}">${p.date.replace(/-/g, '.')}</time>
    </a></li>`).join('') : `<li class="empty">${esc(L.common.noResult)}</li>`}
  </ul>
  <ul class="board board-search" data-sresults hidden></ul>
  ${nPages > 1 ? `<nav class="pager rv" aria-label="pagination">
    ${Array.from({ length: nPages }, (_, i) => `<a class="${i + 1 === page ? 'on' : ''}" href="${pageUrl(i + 1)}">${i + 1}</a>`).join('')}
  </nav>` : ''}
</div></section>`,
  });
}

export function newsPost(c, p) {
  const { L, lang, md } = c;
  const N = L.news;
  const body = lang === 'ko' ? p.body : (p.body_en || p.body);
  // 본문 첫 부분을 마크다운 기호 제거 후 요약으로 사용
  const excerpt = body.replace(/[#*>|\-\[\]]/g, '').replace(/\s+/g, ' ').trim().slice(0, 150);
  return layout(c, {
    title: `${lang === 'ko' ? p.title : p.title_en} | ${N.title}`, desc: excerpt || (lang === 'ko' ? p.title : p.title_en),
    ogType: 'article', path: `${lang}/news/${p.slug}/`,
    body: pageHero(c, { sec: 'news', title: N.title, crumbs: [[N.title, 'news/'], [N.catNames[p.category] || p.category]] }) + `
<section class="sec"><div class="wrap"><div class="post">
  <header class="post-head rv">
    <em class="chip">${esc(N.catNames[p.category] || p.category)}</em>
    <h2>${esc(lang === 'ko' ? p.title : p.title_en)}</h2>
    <time datetime="${p.date}">${L.common.date} ${p.date.replace(/-/g, '.')}</time>
  </header>
  ${p.files && p.files.length ? `<ul class="post-files rv">${p.files.map((f, fi) => `<li><a href="${esc(f.src)}" download><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m21.4 11.05-8.84 8.84a5.5 5.5 0 0 1-7.78-7.78l8.84-8.84a3.67 3.67 0 0 1 5.19 5.19l-8.85 8.84a1.83 1.83 0 0 1-2.59-2.59l8.49-8.49"/></svg>${esc(fileLabel(f, fi, p.files.length, lang))}</a></li>`).join('')}</ul>` : ''}
  <div class="post-body rv">${md(body)}</div>
  <div class="post-foot rv"><a class="btn-line" href="/${lang}/news/">${esc(L.common.list)}</a></div>
</div></div></section>`,
  });
}

/* ---------- DB광고 ---------- */
// 유튜브 링크에서 영상 ID 추출 (watch?v=, youtu.be/, shorts/, ID 단독 모두 지원)
function ytId(u) {
  if (!u) return null;
  const m = String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || String(u).match(/^([\w-]{11})$/);
  return m ? m[1] : null;
}
// 가벼운 플레이어: 처음엔 썸네일+재생 버튼만 보여 주고, 클릭할 때 유튜브 플레이어를 불러온다
// (영상 7개의 플레이어를 한꺼번에 띄우면 로딩 동안 검은 화면이 보이고 페이지가 무거워짐 — main.js가 iframe으로 교체)
const ytEmbed = (id, title) => `<div class="yt"><a class="yt-lite" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" data-yt="${id}" data-title="${esc(title || 'video')}" aria-label="${esc(title || 'video')} — play"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" decoding="async"><span class="yt-play" aria-hidden="true"></span></a></div>`;
const ytPlaceholder = lang => `<div class="yt yt-empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 9 5 3-5 3z"/></svg><span>${lang === 'ko' ? '영상 준비 중' : 'Coming soon'}</span></div>`;

export function newsAds(c) {
  const { L, lang, ads } = c;
  const A = L.news.ads;
  const f = ads.featured;
  const fid = ytId(f.youtube);
  const items = (ads.items || []).filter(i => ytId(i.youtube) || (i.title && i.title[lang]));
  return layout(c, {
    title: A.docTitle, desc: A.intro, path: `${lang}/news/ads/`,
    body: pageHero(c, { sec: 'news', title: A.title, crumbs: [[L.nav.news, 'news/'], [A.title]] }) + `
<section class="sec"><div class="wrap">
  <div class="ad-feature">
    <div class="ad-copy rv">
      <em class="ad-eyebrow">BRAND CAMPAIGN</em>
      <h2>${esc(f[lang].title)}</h2>
      ${f[lang].body.map(t => `<p>${esc(t)}</p>`).join('')}
      <a class="btn-line" href="${esc(ads.channelUrl)}" target="_blank" rel="noopener">DB Youtube ${ARROW}</a>
    </div>
    <div class="ad-main rv">${fid ? ytEmbed(fid, f[lang].title) : ytPlaceholder(lang)}</div>
  </div>
  ${items.length ? `<div class="ad-grid">
    ${items.map(i => {
      const id = ytId(i.youtube);
      return `<div class="ad-item rv">${id ? ytEmbed(id, i.title?.[lang]) : ytPlaceholder(lang)}${i.title?.[lang] ? `<strong>${esc(i.title[lang])}</strong>` : ''}</div>`;
    }).join('')}
  </div>` : `<p class="ad-empty rv">${esc(A.empty)}</p>`}
</div></section>`,
  });
}

/* ---------- 문의 · 404 · 루트 ---------- */
/* ---------- 투자정보 ---------- */
const finNum = n => n == null ? '-' : n < 0 ? `(${Math.abs(n).toLocaleString('ko-KR')})` : n.toLocaleString('ko-KR');

export function irFinance(c) {
  const { L, lang, finance } = c;
  const F = L.ir.finance;
  let body;
  if (!finance.ready) {
    body = `<div class="fin-empty rv"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 5-7"/></svg><p>${esc(F.empty)}</p></div>`;
  } else {
    const unit = esc(finance.unit[lang]);
    const yearTh = finance.years.map(y => `<th scope="col">${esc(periodLabel(y.label, lang))}<em>${esc(y.year)}</em></th>`).join('');
    const table = (rows, title, catSpan) => `
    <div class="fin-tablewrap rv" data-hint="${esc(F.swipe)}">
      <div class="fin-thead"><h3>${esc(title)}</h3><span>(${unit})</span></div>
      <table class="fin-table">
        <colgroup>${catSpan > 1 ? '<col style="width:110px"><col>' : '<col>'}<col style="width:22%"><col style="width:22%"><col style="width:22%"></colgroup>
        <thead><tr><th scope="col"${catSpan > 1 ? ` colspan="${catSpan}"` : ''}>${esc(F.catLabel)}</th>${yearTh}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
    const bsRows = finance.bs.map(g => {
      if (g.rows.length === 1 && !g.rows[0].ko) {
        const r = g.rows[0];
        return `<tr class="strong"><th scope="row" colspan="2" class="fin-group">${esc(g.group[lang])}</th>${r.v.map(v => `<td>${finNum(v)}</td>`).join('')}</tr>`;
      }
      return g.rows.map((r, ri) => `<tr${r.strong ? ' class="strong"' : ''}>
      ${ri === 0 ? `<th scope="rowgroup" rowspan="${g.rows.length}" class="fin-group">${esc(g.group[lang])}</th>` : ''}
      <td class="fin-name">${esc(lang === 'ko' ? r.ko : r.en)}</td>${r.v.map(v => `<td>${finNum(v)}</td>`).join('')}</tr>`).join('');
    }).join('');
    const isRows = finance.is.map(r => `<tr${r.strong ? ' class="strong"' : ''}>
      <td class="fin-name">${esc(lang === 'ko' ? r.ko : r.en)}</td>${r.v.map(v => `<td>${finNum(v)}</td>`).join('')}</tr>`).join('');
    const notes = (finance.notes && finance.notes[lang] && finance.notes[lang].length)
      ? `<ul class="fin-notes rv">${finance.notes[lang].map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : '';
    const asOf = finance.asOf[lang] ? `<p class="fin-asof rv">${esc(finance.asOf[lang])}</p>` : '';
    body = `
  ${asOf}
  ${table(bsRows, F.bsTableTitle, 2)}
  ${table(isRows, F.isTableTitle, 1)}
  ${notes}`;
  }
  return layout(c, {
    title: F.docTitle, desc: F.intro, path: `${lang}/ir/finance/`,
    body: pageHero(c, { sec: 'ir', title: F.title, crumbs: [[L.nav.ir, 'ir/finance/'], [F.title]] }) + `
<section class="sec"><div class="wrap">
  <p class="lead esg-intro rv">${esc(F.intro)}</p>
  ${body}
</div></section>`,
  });
}

export function irDisclosure(c) {
  const { L, lang } = c;
  const D = L.ir.disclosure;
  const dartEmbed = 'https://dart.fss.or.kr/html/search/SearchCompanyIR3_M.html?textCrpNm=%EB%94%94%EB%B9%84%EC%9B%94%EB%93%9C';
  return layout(c, {
    title: D.docTitle, desc: D.intro, path: `${lang}/ir/disclosure/`,
    body: pageHero(c, { sec: 'ir', title: D.title, crumbs: [[L.nav.ir, 'ir/finance/'], [D.title]] }) + `
<section class="sec"><div class="wrap">
  <p class="lead esg-intro rv">${esc(D.intro)}</p>
  <div class="dart-frame rv" data-dartfit="1080"><iframe src="${dartEmbed}" title="DART" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
</div></section>`,
  });
}

/* ---------- ESG ---------- */
export function esgPolicy(c) {
  const { L, lang } = c;
  const E = L.esg.policy;
  return layout(c, {
    title: E.docTitle, desc: E.intro, path: `${lang}/esg/policy/`, cls: 'gnb-clear',
    body: pageHero(c, { sec: 'esg', title: E.title, crumbs: [[L.nav.esg, 'esg/policy/'], [E.title]] }) + `
<section class="sec"><div class="wrap">
  <p class="lead esg-intro rv">${esc(E.intro)}</p>
  <ol class="esg-list">
    ${E.items.map((item, i) => `<li class="rv"><em>${String(i + 1).padStart(2, '0')}</em><p>${esc(item)}</p></li>`).join('')}
  </ol>
</div></section>`,
  });
}

export function esgEthics(c) {
  const { L, lang } = c;
  const E = L.esg.ethics;
  return layout(c, {
    title: E.docTitle, desc: E.intro, path: `${lang}/esg/ethics/`, cls: 'gnb-clear',
    body: pageHero(c, { sec: 'esg', title: E.title, crumbs: [[L.nav.esg, 'esg/policy/'], [E.title]] }) + `
<section class="sec"><div class="wrap">
  <p class="lead esg-intro rv">${esc(E.intro)}</p>
  <ol class="ethics-list">
    ${E.items.map(([k, d], i) => `<li class="rv"><span class="eth-no">${String(i + 1).padStart(2, '0')}</span><strong>${esc(k)}</strong><p>${esc(d)}</p></li>`).join('')}
  </ol>
</div></section>`,
  });
}

export function contact(c) {
  const { L, lang } = c;
  const T = L.contact;
  return layout(c, {
    title: T.docTitle, desc: T.intro, path: `${lang}/contact/`,
    body: pageHero(c, { title: T.title, crumbs: [[T.title]] }) + `
<section class="sec"><div class="wrap">
  <p class="lead rv">${esc(T.intro)}</p>
  <dl class="facts contact-facts rv">
    ${T.items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v.startsWith('www.') ? `<a class="tlink" href="https://${esc(v)}" target="_blank" rel="noopener">${esc(v)}</a>` : esc(v)}</dd></div>`).join('')}
  </dl>
  <div class="callout rv"><strong>${esc(T.hoursTitle)}</strong><p>${esc(T.hours)}</p></div>
  <a class="btn-solid rv" href="/${lang}/about/location/">${esc(T.locationBtn)} ${ARROW}</a>
</div></section>`,
  });
}

export function notFound(c) {
  const { L, lang } = c;
  return layout(c, {
    title: `404 | ${c.site.company[lang].name}`, desc: L.notFound.desc, path: `${lang}/404.html`,
    body: `<section class="sec nf"><div class="wrap rv">
  <strong class="nf-code">404</strong>
  <h1>${esc(L.notFound.title)}</h1>
  <p>${esc(L.notFound.desc)}</p>
  <a class="btn-solid" href="/${lang}/">${esc(L.notFound.home)} ${ARROW}</a>
</div></section>`,
  });
}

export function rootRedirect({ site }) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>DB WORLD</title>
<meta name="description" content="부동산 개발·PM·CM·컨설팅과 레인보우힐스CC 운영까지, 부동산의 전 생애주기를 아우르는 DB그룹의 종합부동산서비스 전문기업 DB월드입니다.">
<meta property="og:title" content="DB WORLD | DB그룹 종합부동산서비스">
<meta property="og:description" content="부동산 개발·PM·CM·컨설팅과 레인보우힐스CC 운영까지, 부동산의 전 생애주기를 아우르는 종합부동산서비스 전문기업입니다.">
<meta property="og:type" content="website">
<meta property="og:url" content="${site.baseUrl}/">
<meta property="og:locale" content="ko_KR">
<meta property="og:image" content="${site.baseUrl}/assets/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="naver-site-verification" content="ca82b1da4be5955750c4a48ee7f4552de0691e88">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0; url=/ko/">
<script>
  var l = (navigator.language || 'ko').toLowerCase();
  location.replace(l.indexOf('ko') === 0 ? '/ko/' : '/en/');
</script>
<link rel="canonical" href="${site.baseUrl}/ko/">
</head>
<body><a href="/ko/">한국어</a> · <a href="/en/">English</a></body>
</html>`;
}
