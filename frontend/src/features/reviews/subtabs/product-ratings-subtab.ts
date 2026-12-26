// Vels Agro Enterprise — Product Ratings & Machinery Scorecard Subtab (Section 22)
// Per-Machine Rating Breakdown, 1-to-5 Star Distribution Bars, & Farmer CSAT Index

import { ReviewItem, getStoredReviews } from '../reviews-data';
import { escapeHtml, showToast } from '../../../main';
import { gsap, motionDuration, animateCounter } from '../../../core/motion';

interface ProductScorecard {
  id: string;
  name: string;
  category: string;
  image: string;
  reviewsCount: number;
  averageRating: number;
  recommendationRate: number;
  distribution: { [star: number]: number }; // percentage
  highlights: string[];
}

export function renderProductRatingsSubtab(container: HTMLElement): void {
  const reviews = getStoredReviews().filter(r=>r.status==='approved');
  const scorecards = generateProductScorecards(reviews);

  container.innerHTML = `
    <div class="reviews-container">
      <!-- Header -->
      <div class="reviews-header">
        <div class="reviews-header__title-group">
          <h2>
            <span>🚜 Machinery Ratings & Performance Scorecard</span>
            <span class="tag" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-size:12px; font-weight:700;">Section 22</span>
          </h2>
          <p>Analyze star distributions, four- and five-star shares, and customer sentiment per agricultural implement model.</p>
        </div>
        <div class="reviews-header__actions">
          <button type="button" class="btn btn--ghost" id="btn-export-ratings-summary">
            <svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export Scorecard CSV
          </button>
        </div>
      </div>


      <div class="reviews-kpi-grid">
        ${[
          ['Published reviews', reviews.length],
          ['Highest rated product', scorecards[0]?.name ?? '—'],
          ['Five-star reviews',reviews.filter(r=>r.rating===5).length],
          ['Rated products',scorecards.length],
        ].map(([label,value])=>`<div class="reviews-kpi-card"><div class="reviews-kpi-card__label">${label}</div><div class="reviews-kpi-card__value">${escapeHtml(String(value))}</div></div>`).join('')}
      </div>
      ${scorecards.length?'':'<p>No published ratings yet.</p>'}
      <div class="prod-score-grid">
        ${scorecards.map((sc) => renderScorecardHtml(sc)).join('')}
      </div>
    </div>
  `;

  // Animate in
  const mainWrapper = container.querySelector('.reviews-container');
  if (mainWrapper) {
    requestAnimationFrame(() => mainWrapper.classList.add('is-ready'));
  }

  const cards = container.querySelectorAll('.prod-score-card');
  if (cards.length > 0) {
    gsap.fromTo(
      cards,
      { opacity: 0, y: 24, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        stagger: 0.07,
        duration: motionDuration(0.45),
        ease: 'power3.out',
      }
    );
  }

  // Animate progress bars
  container.querySelectorAll<HTMLElement>('.star-dist-row__fill').forEach((bar, i) => {
    const pct = bar.dataset.pct || '0';
    gsap.to(bar, {
      width: `${pct}%`,
      duration: motionDuration(0.85),
      delay: motionDuration(0.15 + (i % 5) * 0.05),
      ease: 'power2.out',
    });
  });

  // Bind Export CSV
  const exportBtn = container.querySelector('#btn-export-ratings-summary');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      exportScorecardsCsv(scorecards);
    });
  }
}

function renderScorecardHtml(sc: ProductScorecard): string {
  return `
    <div class="prod-score-card">
      <div class="prod-score-card__top">
        ${
          sc.image && !sc.image.includes('unsplash.com')
            ? `<img src="${escapeHtml(sc.image)}" alt="${escapeHtml(sc.name)}" class="prod-score-card__thumb" onerror="this.style.display='none'" />`
            : `<span class="prod-score-card__thumb" style="display:inline-flex;align-items:center;justify-content:center;background:#f1f5f9;color:#475569;font-size:20px;">🚜</span>`
        }
        <div class="prod-score-card__info">
          <h4>${escapeHtml(sc.name)}</h4>
          <p><span class="tag" style="background:var(--surface-2); font-size:10px;">${escapeHtml(sc.category)}</span> • ${sc.reviewsCount} reviews</p>
        </div>
      </div>

      <div class="prod-score-card__metrics">
        <div>
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: var(--muted); letter-spacing: 0.05em; margin-bottom: 2px;">Overall Rating</div>
          <div class="prod-score-card__overall-rating">
            <span>${sc.averageRating.toFixed(1)}</span>
            <span style="color: #f59e0b; font-size: 20px;">★</span>
          </div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: var(--muted); letter-spacing: 0.05em; margin-bottom: 2px;">4 or 5 stars</div>
          <div style="font-size: 16px; font-weight: 800; color: #059669;">${sc.recommendationRate}%</div>
        </div>
      </div>

      <!-- Star Distribution Bars -->
      <div class="prod-score-card__bars">
        ${[5, 4, 3, 2, 1]
          .map((star) => {
            const pct = sc.distribution[star] || 0;
            return `
            <div class="star-dist-row">
              <span style="width: 24px; font-weight: 700;">${star}★</span>
              <div class="star-dist-row__track">
                <div class="star-dist-row__fill" data-pct="${pct}" style="width: 0%;"></div>
              </div>
              <span style="width: 32px; text-align: right; font-feature-settings: 'tnum';">${pct}%</span>
            </div>
          `;
          })
          .join('')}
      </div>

      <!-- Highlights -->
      <div style="display: flex; gap: 4px; flex-wrap: wrap;">
        ${sc.highlights
          .map((h) => `<span class="tag" style="background:#ecfdf5; color:#047857; font-size:10px; font-weight:700;">✓ ${escapeHtml(h)}</span>`)
          .join('')}
      </div>

      <!-- Footer Action -->
      <div style="border-top: 1px solid var(--border); padding-top: 10px; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 11px; color: var(--muted);">Published buyer reviews</span>
        <a href="#/reviews/all" style="color: var(--primary); font-weight: 700; font-size: 12px; text-decoration: none;">
          View Feedbacks &rarr;
        </a>
      </div>
    </div>
  `;
}

function generateProductScorecards(reviews: ReviewItem[]): ProductScorecard[] {
  const groups = new Map<string,ReviewItem[]>();
  for (const r of reviews) {
    if (!groups.has(r.productId)) groups.set(r.productId,[]);
    groups.get(r.productId)!.push(r);
  }
  return [...groups.values()].map(items=>{
    const first=items[0];
    const percent=(n:number)=>Math.round(n*100/items.length);
    const distribution=Object.fromEntries([1,2,3,4,5].map(stars=>[stars,percent(items.filter(r=>r.rating===stars).length)]));
    return {id:first.productId,name:first.productName,category:first.productCategory,image:first.productImage,
      reviewsCount:items.length,averageRating:items.reduce((sum,r)=>sum+r.rating,0)/items.length,
      recommendationRate:percent(items.filter(r=>r.rating>=4).length),distribution,
      highlights:items.map(r=>r.title).filter(Boolean).slice(0,3)};
  }).sort((a,b)=>b.averageRating-a.averageRating || b.reviewsCount-a.reviewsCount);
}

function exportScorecardsCsv(items: ProductScorecard[]): void {
  const headers = ['Product ID', 'Machinery Name', 'Category', 'Reviews Count', 'Average Rating', '4 or 5 star share (%)', '5-Star %', '4-Star %', '3-Star %', '2-Star %', '1-Star %'];
  const rows = items.map((sc) => [
    sc.id,
    `"${sc.name}"`,
    `"${sc.category}"`,
    sc.reviewsCount,
    sc.averageRating,
    sc.recommendationRate,
    sc.distribution[5] || 0,
    sc.distribution[4] || 0,
    sc.distribution[3] || 0,
    sc.distribution[2] || 0,
    sc.distribution[1] || 0,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Vels_Agro_Machinery_Ratings_Scorecard_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast('Machinery Scorecard exported to CSV.');
}
