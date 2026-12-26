import { sectionPath } from './sectionPath';
import { gsap, motionDuration } from './motion';
import { FeaturePage } from '../types/common';
import { domQuery, queryOne, domQueryAll, escapeHtml } from '../utils/dom';
import { closeCurrentPopover } from '../ui/popover';

export interface RouteMeta {
  label: string;
  icon: string;
  subs: [string, string][];
}

export const ROUTES_CONFIG: Record<string, RouteMeta> = {
  dashboard: {
    label: 'Dashboard',
    icon: 'grid',
    subs: [
      ['overview', 'Overview'],
      ['activity', 'Activity'],
      ['alerts', 'Alerts'],
    ],
  },
  categories: {
    label: 'Categories',
    icon: 'grid',
    subs: [
      ['list', 'Main Categories'],
      ['sub', 'Sub-categories'],
      ['brands', 'Brands & Matrix'],
    ],
  },
  products: {
    label: 'Products',
    icon: 'box',
    subs: [
      ['catalog', 'Catalog'],
      ['batches', 'Batches'],
    ],
  },
  orders: {
    label: 'Orders',
    icon: 'orders',
    subs: [
      ['all', 'All orders'],
      ['board', 'Board'],
      ['returns', 'Returns'],
      ['payments', 'Payments'],
      ['shipments', 'Shipments'],
    ],
  },
  purchasing: {
    label: 'Purchasing',
    icon: 'cart',
    subs: [
      ['orders', 'Purchase orders'],
      ['suppliers', 'Suppliers'],
      ['materials', 'Materials'],
    ],
  },
  warehouses: {
    label: 'Warehouses',
    icon: 'warehouse',
    subs: [
      ['locations', 'Locations'],
      ['transfers', 'Transfers'],
      ['counts', 'Counts'],
    ],
  },
  partners: {
    label: 'Partners',
    icon: 'store',
    subs: [
      ['dealers', 'Dealers'],
      ['mechanics', 'Mechanics'],
      ['approvals', 'Approvals'],
      ['referrals', 'Referrals'],
      ['commissions', 'Commissions'],
    ],
  },
  promotions: {
    label: 'Promotions',
    icon: 'tag',
    subs: [
      ['coupons', 'Coupon Codes'],
      ['discounts', 'Product & Category Offers'],
      ['dealers', 'Dealer Special Schemes'],
      ['banners', 'Banners & Featured'],
    ],
  },
  reviews: {
    label: 'Reviews',
    icon: 'star',
    subs: [
      ['all', 'All Reviews'],
      ['products', 'Product Ratings'],
      ['feedback', 'Customer Feedback'],
    ],
  },
  analytics: {
    label: 'Analytics',
    icon: 'chart',
    subs: [
      ['overview', 'Overview'],
      ['sales', 'Sales'],
      ['stock', 'Stock health'],
    ],
  },
  customers: {
    label: 'Customers',
    icon: 'users',
    subs: [
      ['farmers', 'Customers'],
    ],
  },
  settings: {
    label: 'Settings',
    icon: 'gear',
    subs: [
      ['account', 'Account'],
      ['company', 'Company'],
      ['team', 'Team & roles'],
      ['notifications', 'Notifications'],
    ],
  },
  help: {
    label: 'Help',
    icon: 'help',
    subs: [
      ['center', 'Help center'],
      ['tickets', 'My tickets'],
    ],
  },
  login: {
    label: 'Login',
    icon: 'help',
    subs: [['', 'Sign in']],
  },
};

const KNOWN_ROUTE_NAMES = Object.keys(ROUTES_CONFIG);
const EXTRA_DRAWER_ROUTES = ['purchasing', 'analytics', 'customers', 'settings', 'help'];

let registeredLoaders: Record<string, () => Promise<{ page: any }>> = {};

export function registerRouteLoaders(loaders: Record<string, () => Promise<{ page: any }>>): void {
  registeredLoaders = loaders;
}

export const ROUTE_LOADERS: Record<string, () => Promise<{ page: any }>> = new Proxy(registeredLoaders, {
  get(_target, prop: string) {
    return registeredLoaders[prop];
  },
  set(_target, prop: string, value) {
    registeredLoaders[prop] = value;
    return true;
  },
});

export function parseRoute(input: string): { name: string; params: string[]; search: string } {
  const [rawPathPart, rawSearchPart = ''] = (input || '').split('?');
  const clean = rawPathPart.replace(/^#?\/?/, '');
  const [section, ...rest] = clean.split('/').filter(Boolean).map(decodeURIComponent);
  const search = rawSearchPart ? `?${rawSearchPart}` : '';

  if (section === 'login') {
    return { name: 'login', params: [], search };
  }

  if (section === 'payments') {
    return { name: 'orders', params: ['payments', ...rest], search };
  }

  if (section === 'shipments') {
    return { name: 'orders', params: ['shipments', ...rest], search };
  }

  if (section === 'offers') {
    return { name: 'promotions', params: ['coupons', ...rest], search };
  }

  if (section === 'customers' && rest[1] && ['stockists', 'shoppers'].includes(rest[0])) {
    return { name: section, params: rest, search };
  }

  if (section === 'dealers') return { name: 'partners', params: ['dealers'], search };
  if (section === 'farmers') {
    return { name: 'customers', params: ['farmers', ...rest], search };
  }

  if (section === 'ratings') {
    return { name: 'reviews', params: ['products', ...rest], search };
  }

  if (!section || !KNOWN_ROUTE_NAMES.includes(section)) {
    return { name: 'dashboard', params: ['overview'], search };
  }

  const meta = ROUTES_CONFIG[section];
  const hasMatchingSub =
    meta.subs.some(([s]) => s === rest[0]) || (section === 'products' && rest[0] === 'item');
  const defaultSub = meta.subs[0][0];

  const params = hasMatchingSub
    ? rest
    : [defaultSub, ...rest.slice(rest[0] && !hasMatchingSub ? 1 : 0)];

  return { name: section, params, search };
}

export function syncDocumentTitle(page: any, params: string[]): void {
  let pageTitle = typeof page.title === 'function' ? page.title(params) : page.title;
  if (pageTitle === 'Cycle counts') pageTitle = 'Counts';
  document.title = `${pageTitle} \u00B7 Vels`;
}

export function navigateTo(url: string): void {
  let path = (url || '').replace(/^#/, '');
  if (!path.startsWith('/')) path = '/' + path;

  if (`${location.pathname}${location.search || ''}` !== path) {
    history.pushState(null, '', path);
    executeRouteTransition();
  } else {
    executeRouteTransition();
  }
}

// Global window registration (never clobber main.ts router if already mounted)
if (typeof window !== 'undefined' && typeof (window as any).navigateTo !== 'function') {
  (window as any).navigateTo = navigateTo;
}

const mountedPages = new Set<string>();
let activeRouteState: { name: string; params: string[]; page: FeaturePage } | null = null;
let lastSubtabParam: string | undefined;
let routeTransitionEpoch = 0;
let currentTabsSection: string | null = null;

export function renderSubtabs(routeName: string, activeSub: string, animate = false): void {
  const tabsTrack = queryOne<HTMLElement>('#tabs');
  if (!tabsTrack) return;

  if (routeName === 'login') {
    tabsTrack.innerHTML = '';
    currentTabsSection = null;
    return;
  }

  const meta = ROUTES_CONFIG[routeName];
  if (!meta) return;

  const normalizedSub = routeName === 'products' && activeSub === 'item' ? 'catalog' : activeSub;

  if (currentTabsSection !== routeName || !queryOne('.tabs__pill', tabsTrack)) {
    currentTabsSection = routeName;
    tabsTrack.innerHTML = `<span class="tabs__pill" aria-hidden="true"></span>${meta.subs
      .map(
        ([sub, label], idx) =>
          `<a class="tab" href="${sectionPath(routeName, sub)}" data-sub="${sub}">${
            idx === 0 ? `<span class="tab__sec">${escapeHtml(meta.label)}</span>` : ''
          }<span>${escapeHtml(label)}</span></a>`
      )
      .join('')}`;
  }

  domQueryAll('.tab', tabsTrack).forEach((tab) => {
    if (tab.dataset.sub === normalizedSub) {
      tab.setAttribute('aria-current', 'page');
    } else {
      tab.removeAttribute('aria-current');
    }
  });

  const activeTab = queryOne<HTMLElement>('.tab[aria-current="page"]', tabsTrack);
  const pill = queryOne<HTMLElement>('.tabs__pill', tabsTrack);
  if (pill && activeTab) {
    const placePill = () => {
      if (!activeTab.offsetWidth) return;
      const totalW = Math.max(tabsTrack.scrollWidth, tabsTrack.clientWidth);
      const totalH = Math.max(tabsTrack.scrollHeight, tabsTrack.clientHeight);
      const left = activeTab.offsetLeft;
      const right = Math.max(0, totalW - (left + activeTab.offsetWidth));
      const top = activeTab.offsetTop;
      const bottom = Math.max(0, totalH - (top + activeTab.offsetHeight));
      gsap.to(pill, {
        clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round 999px)`,
        opacity: 1,
        x: 0,
        duration: motionDuration(animate ? 0.3 : 0),
        ease: 'power3.out',
      });
    };
    requestAnimationFrame(placePill);
    activeTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}

export function syncSidebarNavigation(routeName: string): void {
  const track = queryOne<HTMLElement>('.nav__track');
  if (!track) return;

  domQueryAll('.nav__item[data-route]', track).forEach((item) => {
    if (item.getAttribute('data-route') === routeName) {
      item.setAttribute('aria-current', 'page');
    } else {
      item.removeAttribute('aria-current');
    }
  });

  const isSmallScreen = window.matchMedia('(max-width: 760px)').matches;
  const activeItem =
    queryOne<HTMLElement>('.nav__track > .nav__item[aria-current="page"]', track) ??
    (isSmallScreen && EXTRA_DRAWER_ROUTES.includes(routeName)
      ? queryOne<HTMLElement>('.nav__more', track)
      : null);

  const pill = queryOne<HTMLElement>('.nav__pill', track);
  if (pill && activeItem) {
    gsap.to(pill, {
      y: activeItem.offsetTop,
      height: activeItem.offsetHeight,
      duration: motionDuration(0.3),
      ease: 'power3.out',
    });
  }
}

export async function executeRouteTransition(skipAnimation = false): Promise<void> {
  // Read current URL from location.pathname + location.search first (standard HTML5 history router)
  let raw = `${location.pathname}${location.search || ''}`;
  if (location.hash && location.hash.startsWith('#/')) {
    raw = location.hash.replace(/^#/, '');
    history.replaceState(null, '', raw);
  }
  if (!raw || raw === '/' || raw === '') {
    raw = '/dashboard/overview';
  }

  let isAuthenticated = false;
  try {
    const token = localStorage.getItem('Vels:token');
    isAuthenticated = Boolean(token && token.length > 20);
  } catch {}

  if (!isAuthenticated && !raw.startsWith('/login')) {
    raw = '/login';
  } else if (isAuthenticated && (raw === '/login' || raw === '/login/')) {
    raw = '/dashboard/overview';
  }

  const { name, params, search } = parseRoute(raw);
  const canonicalPath = name === 'login' ? '/login' : sectionPath(name, ...params) + search;

  if (`${location.pathname}${location.search || ''}` !== canonicalPath || location.hash) {
    history.replaceState(null, '', canonicalPath);
  }

  const currentEpoch = ++routeTransitionEpoch;
  closeCurrentPopover(true);
  const floatingToast = document.querySelector<HTMLElement>('.toast');
  if (floatingToast && floatingToast.parentElement !== document.body) {
    document.body.appendChild(floatingToast);
  }
  const modalEl = document.querySelector<HTMLDialogElement>('#modal');
  if (modalEl?.open) modalEl.close();
  const drawerEl = document.querySelector<HTMLDialogElement>('#drawer');
  if (drawerEl?.open) drawerEl.close();

  // Set html data-route attribute
  document.documentElement.setAttribute('data-route', name);

  // Load feature module
  const loader = ROUTE_LOADERS[name];
  if (!loader) return;
  const mod = await loader();
  const page = mod.page;

  if (currentEpoch !== routeTransitionEpoch) return;

  const viewContainer = domQuery<HTMLElement>(`[data-view="${name}"]`);
  const isMounted = mountedPages.has(name);

  // Hide all other views
  domQueryAll<HTMLElement>('.view').forEach((v) => {
    if (v !== viewContainer) {
      v.hidden = true;
    }
  });

  if (!isMounted) {
    mountedPages.add(name);
    page.mount(viewContainer);
  }

  const previousRoute = activeRouteState;
  const isSameRoute = previousRoute?.name === name;
  const isSubtabChange = lastSubtabParam !== params[0];
  lastSubtabParam = params[0];

  renderSubtabs(name, params[0] ?? '', true);
  syncSidebarNavigation(name);
  syncDocumentTitle(page, params);

  if (previousRoute && !isSameRoute) {
    previousRoute.page.leave?.();
  }

  const mainEl = domQuery<HTMLElement>('#main');
  if (mainEl && viewContainer) {
    mainEl.prepend(viewContainer);
  }

  viewContainer.hidden = false;

  const onEnter = () => {
    window.scrollTo({ top: 0, left: 0 });
    page.enter({ params, first: !isMounted, same: isSameRoute });
    viewContainer.dataset.entered = '1';
    if (!skipAnimation) {
      const headTitle = viewContainer.querySelector<HTMLElement>('.head__title');
      headTitle?.focus({ preventScroll: true });
    }
  };

  if (!isSameRoute && !skipAnimation && motionDuration(0.26) > 0) {
    gsap.fromTo(
      viewContainer,
      { opacity: 0 },
      { opacity: 1, duration: motionDuration(0.26), ease: 'power2.out', clearProps: 'opacity' }
    );
    onEnter();
  } else {
    onEnter();
  }

  activeRouteState = { name, params, page };
}

export function initRouter(): void {
  window.addEventListener('hashchange', () => {
    executeRouteTransition();
  });

  window.addEventListener('popstate', () => {
    executeRouteTransition();
  });

  // Intercept all internal relative anchor link clicks
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest('a');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href) return;
    if (href.startsWith('#') && !href.startsWith('#/')) return;
    if (a.target === '_blank' || a.hasAttribute('download') || a.getAttribute('rel') === 'external') return;
    if (/^(https?:|mailto:|tel:)/i.test(href)) return;

    e.preventDefault();
    navigateTo(href);
  });
}
