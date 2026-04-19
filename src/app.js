import { Store } from './store.js';

const CATEGORIES = [
  { value: 'tutorial', label: 'Tutorial' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'backend', label: 'Backend' },
  { value: 'devops', label: 'DevOps' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'other', label: 'Diğer' }
];

const STATUS_LABELS = {
  new: 'Yeni',
  progress: 'Yapılıyor',
  done: 'Tamamlandı'
};

const CATEGORY_LABELS = {
  tutorial: 'Tutorial',
  frontend: 'Frontend',
  backend: 'Backend',
  devops: 'DevOps',
  mobile: 'Mobile',
  other: 'Diğer'
};

function timeAgo(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'az önce';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} dk önce`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} gün önce`;
  const months = Math.floor(days / 30);
  return `${months} ay önce`;
}

export class App {
  constructor(root) {
    this.root = root;
    this.store = new Store();
    this.currentTab = 'list'; // 'list' or 'new'
    this.currentFilter = 'all';
  }

  init() {
    this.render();
    this.store.subscribe(() => this.renderContent());
  }

  render() {
    this.root.innerHTML = '';

    const container = this.createElement('div', 'app-container');
    container.append(
      this.createHeader(),
      this.createNavTabs(),
      this.createElement('main', null, { id: 'content' }),
      this.createElement('div', 'toast', { id: 'toast' })
    );

    this.root.appendChild(container);
    this.bindNavigation();
    this.renderContent();
  }

  createElement(tag, className, attrs = {}) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
    return el;
  }

  createHeader() {
    const header = this.createElement('header', 'header');

    const logo = this.createElement('div', 'header__logo');
    const icon = this.createElement('div', 'header__icon');
    icon.textContent = '▶';
    const title = this.createElement('h1', 'header__title');
    title.textContent = 'VReq';
    logo.append(icon, title);

    const subtitle = this.createElement('p', 'header__subtitle');
    subtitle.textContent = 'Video isteklerini paylaş, oyla ve takip et';

    header.append(logo, subtitle);
    return header;
  }

  createNavTabs() {
    const nav = this.createElement('nav', 'nav-tabs', { id: 'nav-tabs' });

    const tabs = [
      { key: 'list', label: '📋 İstekler', id: 'tab-list' },
      { key: 'new',  label: '✏️ Yeni İstek', id: 'tab-new' }
    ];

    tabs.forEach(({ key, label, id }) => {
      const btn = this.createElement('button', 'nav-tab', { 'data-tab': key, id });
      if (this.currentTab === key) btn.classList.add('nav-tab--active');
      btn.textContent = label;
      nav.appendChild(btn);
    });

    return nav;
  }

  bindNavigation() {
    const tabs = this.root.querySelector('#nav-tabs');
    tabs.addEventListener('click', (e) => {
      const tab = e.target.closest('.nav-tab');
      if (!tab) return;
      this.currentTab = tab.dataset.tab;

      // Update active tab
      tabs.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('nav-tab--active'));
      tab.classList.add('nav-tab--active');

      this.renderContent();
    });
  }

  renderContent() {
    const content = this.root.querySelector('#content');

    if (this.currentTab === 'new') {
      this.renderForm(content);
    } else {
      this.renderList(content);
    }
  }

  renderForm(container) {
    const categoryOptions = CATEGORIES.map(c =>
      `<option value="${c.value}">${c.label}</option>`
    ).join('');

    container.innerHTML = `
      <section class="form-section">
        <div class="form-card">
          <h2 class="form-card__title">Yeni Video İsteği</h2>
          <form id="request-form">
            <div class="form-group">
              <label class="form-label" for="req-title">Başlık</label>
              <input
                class="form-input"
                type="text"
                id="req-title"
                placeholder="Hangi konuda video istersiniz?"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="req-desc">Açıklama</label>
              <textarea
                class="form-textarea"
                id="req-desc"
                placeholder="Detaylı açıklama yazın..."
                required
              ></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="req-category">Kategori</label>
                <select class="form-select" id="req-category">
                  ${categoryOptions}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="req-author">İsim</label>
                <input
                  class="form-input"
                  type="text"
                  id="req-author"
                  placeholder="Adınız"
                  required
                />
              </div>
            </div>

            <button type="submit" class="btn btn--primary" id="submit-btn">
              Gönder
            </button>
          </form>
        </div>
      </section>
    `;

    const form = container.querySelector('#request-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const title = form.querySelector('#req-title').value.trim();
      const description = form.querySelector('#req-desc').value.trim();
      const category = form.querySelector('#req-category').value;
      const author = form.querySelector('#req-author').value.trim();

      if (!title || !description || !author) return;

      this.store.add({ title, description, category, author });
      this.showToast('✅ İstek başarıyla eklendi!');

      // Switch to list tab
      this.currentTab = 'list';
      this.root.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('nav-tab--active'));
      this.root.querySelector('[data-tab="list"]').classList.add('nav-tab--active');
      this.renderContent();
    });
  }

  renderList(container) {
    const requests = this.store.getAll(this.currentFilter);
    const allCount = this.store.getAll().length;

    const filters = ['all', 'new', 'progress', 'done'];
    const filterLabels = { all: 'Tümü', new: 'Yeni', progress: 'Yapılıyor', done: 'Tamamlandı' };

    const filterChips = filters.map(f => `
      <button
        class="filter-chip ${this.currentFilter === f ? 'filter-chip--active' : ''}"
        data-filter="${f}"
      >${filterLabels[f]}</button>
    `).join('');

    const requestCards = requests.length > 0
      ? requests.map(r => this.renderRequestCard(r)).join('')
      : `
        <div class="empty-state">
          <div class="empty-state__icon">📭</div>
          <p class="empty-state__text">Henüz bu kategoride istek yok</p>
        </div>
      `;

    container.innerHTML = `
      <section class="list-section">
        <div class="list-header">
          <h2 class="list-header__title">Video İstekleri</h2>
          <span class="list-header__count">${allCount} istek</span>
        </div>

        <div class="filter-bar" id="filter-bar">
          ${filterChips}
        </div>

        <div class="request-list" id="request-list">
          ${requestCards}
        </div>
      </section>
    `;

    // Bind filter clicks
    container.querySelector('#filter-bar').addEventListener('click', (e) => {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;
      this.currentFilter = chip.dataset.filter;
      this.renderContent();
    });

    // Bind vote clicks
    container.querySelector('#request-list').addEventListener('click', (e) => {
      const voteBtn = e.target.closest('.request-card__votes');
      if (!voteBtn) return;
      this.store.toggleVote(voteBtn.dataset.id);
    });
  }

  renderRequestCard(request) {
    const hasVoted = this.store.hasVoted(request.id);

    return `
      <article class="request-card">
        <div class="request-card__top">
          <h3 class="request-card__title">${this.escapeHtml(request.title)}</h3>
          <span class="request-card__tag request-card__tag--${request.status}">
            ${STATUS_LABELS[request.status]}
          </span>
        </div>
        <p class="request-card__desc">${this.escapeHtml(request.description)}</p>
        <div class="request-card__meta">
          <span class="request-card__meta-item">
            👤 ${this.escapeHtml(request.author)}
          </span>
          <span class="request-card__meta-item">
            🏷️ ${CATEGORY_LABELS[request.category] || request.category}
          </span>
          <span class="request-card__meta-item">
            🕐 ${timeAgo(request.createdAt)}
          </span>
          <button
            class="request-card__votes ${hasVoted ? 'request-card__votes--voted' : ''}"
            data-id="${request.id}"
          >
            ▲ ${request.votes}
          </button>
        </div>
      </article>
    `;
  }

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  showToast(message) {
    const toast = this.root.querySelector('#toast');
    toast.textContent = message;
    toast.classList.add('toast--visible');
    setTimeout(() => {
      toast.classList.remove('toast--visible');
    }, 2500);
  }
}
