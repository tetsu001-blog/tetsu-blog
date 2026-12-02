const LEGACY_POST_REDIRECTS = {
  '/posts/2026-04-14/': '/posts/ai-generated-text-detection/',
  '/posts/2025-11-23/': '/posts/ai-bubble-collapse-strategy/',
  '/posts/2026-03-04/': '/posts/blogger-not-indexed-escape/',
  '/posts/2026-02-01/': '/posts/chatgpt-yen-pricing/',
  '/posts/2026-03-23/': '/posts/claude-tax-invisible-cost/',
  '/posts/2026-05-06/': '/posts/openai-codex-pet/',
  '/posts/2026-02-11/': '/posts/google-ai-plus-gemini-plan/',
  '/posts/2026-02-19/': '/posts/antigravity-blog-customize/',
  '/posts/2026-05-11/': '/posts/hugo-cloudflare-pages-migration-result/',
  '/posts/2026-01-05/': '/posts/microsoft-windows-annoying-features-off/',
  '/posts/2025-11-15/': '/posts/nhk-public-broadcasting/',
  '/posts/2026-04-02/': '/posts/sakana-chat-comparison/',
  '/posts/2025-12-07/': '/posts/windows-to-linux-lepton/',
  '/posts/2026-01-14/': '/posts/windows-search-everything/',
  '/posts/2025-12-05/': '/posts/ai-career-strategy-30s/',
  '/posts/2025-12-01/': '/posts/labor-standards-inspection-office/',
  '/posts/2026-02-09/': '/posts/political-criticism-necessity/',
  '/posts/2026-02-03/': '/posts/blogger-auto-blog-card/',
  '/posts/2025-11-12/': '/posts/fx-swap-report-202510/',
  '/posts/2025-11-29/': '/posts/fx-swap-report-202511/',
  '/posts/2026-01-01/': '/posts/fx-swap-report-202512/',
  '/posts/2025-11-11/': '/posts/fx-swap-report-202509/',
  '/posts/2026-01-30/': '/posts/fx-swap-report-202601/',
  '/posts/2026-03-01/': '/posts/fx-swap-report-202602/',
  '/posts/2026-05-01/': '/posts/fx-swap-report-202604-2/',
  '/posts/2026-04-03/': '/posts/fx-swap-report-202604/',
  '/posts/2026-05-30/': '/posts/fx-swap-report-202605/',
  '/posts/2026-05-15/': '/posts/gmail-spam-auto-delete/',
  '/posts/2026-02-16/': '/posts/gmail-star-filter-auto-archive/',
  '/posts/2025-12-11/': '/posts/website-to-app-pwa/',
  '/posts/2026-03-03/': '/posts/security-ai-prompt-injection-image/',
  '/posts/2026-03-09/': '/posts/notebooklm-blog-editor/',
  '/posts/2026-04-09/': '/posts/wonderfox-video-converter-review/',
  '/posts/2026-03-05/': '/posts/gemini-infinite-loop-prevention/',
  '/posts/2025-12-31/': '/posts/invoice-system-tax-increase/',
  '/posts/2025-11-19/': '/posts/microsoft-ai-push-backlash/',
  '/posts/2026-02-24/': '/posts/google-mixboard-how-to-use/',
  '/posts/2026-05-19/': '/posts/iforex-bonus-withdrawal/',
  '/posts/2026-04-19/': '/posts/old-tablet-sub-monitor/',
  '/posts/2026-04-04/': '/posts/claude-limit-google-ai-pro/',
  '/posts/2026-03-17/': '/posts/google-ai-pro-cancellation/',
  '/posts/2026-05-25/': '/posts/edge-to-vivaldi-switch/',
  '/posts/2026-01-11/': '/posts/dell-ai-pc-copilot-logo/',
  '/posts/2026-01-12/': '/posts/mxnjpy-settlement-tryjpy/',
  '/posts/2026-03-10/': '/posts/tryjpy-settlement-new-trade/',
  '/posts/2026-02-13/': '/posts/windows-notepad-simple-alternative/',
  '/posts/2026-03-20/': '/posts/fx-swap-animation-tool/',
  '/posts/2026-01-19/': '/posts/affinity-alternatives-free/',
  '/posts/2026-06-06/': '/posts/gemini-3-5-what-changed/',
  '/posts/2025-11-20/': '/posts/consumption-tax-wage-suppression/',
  '/posts/2026-03-11/': '/posts/antigravity-hybrid-use/',
  '/posts/2026-04-26/': '/posts/microsoft-clippy-copilot-keyboard/',
  '/posts/2025-11-28/': '/posts/japan-code-payment-barriers/',
  '/posts/2026-03-28/': '/posts/ctrader-ai-analysis-button/',
  '/posts/2025-11-25/': '/posts/microsoft-edge-recommendation/',
  '/posts/2026-03-06/': '/posts/nano-banana-2-ai-4frame-manga/',
  '/posts/2025-12-18/': '/posts/windows-reliability-linux-transition/',
  '/posts/2026-03-25/': '/posts/openai-sora-shutdown-speculation/',
  '/posts/2026-02-25/': '/posts/hugo-obsidian-migration-barriers/',
  '/posts/2025-12-26/': '/posts/rakutentv-shutdown-digital-ownership/',
  '/posts/2026-03-07/': '/posts/hugo-static-site-generator-benefits/',
  '/posts/2026-01-29/': '/posts/genspark-vs-gemini/',
  '/posts/2026-02-27/': '/posts/openclaw-ai-agent-opinion/',
  '/posts/2026-02-22/': '/posts/blogger-to-hugo-reborn/',
  '/posts/2026-03-14/': '/posts/fx-failure-first-trade/',
};

function resolveRedirectPath(pathname) {
  if (
    pathname === '/feed' ||
    pathname === '/feed/' ||
    pathname === '/atom.xml' ||
    pathname === '/rss.xml' ||
    pathname.startsWith('/feeds/posts/default')
  ) {
    return '/index.xml';
  }

  const normalizedPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return LEGACY_POST_REDIRECTS[normalizedPath] || null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isPagesDev = url.hostname === 'tetsu-blog.pages.dev';
    const redirectedPath = resolveRedirectPath(url.pathname);

    // 旧ドメイン (pages.dev) または旧URLからのアクセスを1回の301リダイレクトで正規URLへ転送
    if (isPagesDev || redirectedPath) {
      url.hostname = 'tetsu-blog.net';
      if (redirectedPath) {
        url.pathname = redirectedPath;
        if (redirectedPath === '/index.xml') {
          url.search = '';
        }
      }
      return Response.redirect(url.toString(), 301);
    }

    // それ以外（すでにtetsu-blog.netの正規URL）は通常通りコンテンツを返す
    const response = await env.ASSETS.fetch(request);

    if (!shouldNoindex(url.pathname)) {
      return response;
    }

    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, follow');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};

function shouldNoindex(pathname) {
  const normalizedPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const noindexPaths = new Set([
    '/about/',
    '/contact/',
    '/thanks/',
    '/privacy/',
    '/swap/',
    '/trade/',
  ]);

  return (
    pathname === '/index.json' ||
    pathname === '/index.xml' ||
    pathname.endsWith('/index.xml') ||
    normalizedPath.startsWith('/tags/') ||
    normalizedPath.startsWith('/categories/') ||
    noindexPaths.has(normalizedPath)
  );
}
