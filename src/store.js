/**
 * Simple reactive store for managing requests.
 * Uses localStorage for persistence.
 */

const STORAGE_KEY = 'vreq_requests';

const sampleRequests = [
  {
    id: '1',
    title: 'Next.js ile Full-Stack Proje Kurulumu',
    description: 'Sıfırdan bir Next.js projesi kurup, API routes, middleware ve authentication nasıl yapılır gösterin.',
    category: 'tutorial',
    status: 'new',
    votes: 12,
    votedBy: [],
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    author: 'Ahmet'
  },
  {
    id: '2',
    title: 'Docker & Kubernetes Deployment Rehberi',
    description: 'Bir uygulamayı Docker ile containerize edip Kubernetes üzerinde deploy etme sürecini anlatan detaylı bir video.',
    category: 'devops',
    status: 'progress',
    votes: 8,
    votedBy: [],
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    author: 'Elif'
  },
  {
    id: '3',
    title: 'CSS Grid ve Flexbox Karşılaştırması',
    description: 'Hangi durumda Grid, hangi durumda Flexbox kullanılmalı? Pratik örneklerle açıklayın.',
    category: 'frontend',
    status: 'done',
    votes: 21,
    votedBy: [],
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    author: 'Mert'
  }
];

export class Store {
  constructor() {
    this.listeners = [];
    this.requests = this._load();
  }

  _load() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to load from localStorage:', e);
    }
    // Return sample data on first load
    this._save(sampleRequests);
    return [...sampleRequests];
  }

  _save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data || this.requests));
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }
  }

  _notify() {
    this.listeners.forEach(fn => fn(this.requests));
  }

  subscribe(fn) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }

  getAll(filter = 'all') {
    if (filter === 'all') return [...this.requests];
    return this.requests.filter(r => r.status === filter);
  }

  add(request) {
    const newRequest = {
      id: Date.now().toString(),
      ...request,
      status: 'new',
      votes: 0,
      votedBy: [],
      createdAt: new Date().toISOString()
    };
    this.requests.unshift(newRequest);
    this._save();
    this._notify();
    return newRequest;
  }

  toggleVote(id) {
    const request = this.requests.find(r => r.id === id);
    if (!request) return;

    const sessionId = this._getSessionId();
    const voteIndex = request.votedBy.indexOf(sessionId);

    if (voteIndex === -1) {
      request.votedBy.push(sessionId);
      request.votes++;
    } else {
      request.votedBy.splice(voteIndex, 1);
      request.votes--;
    }

    this._save();
    this._notify();
  }

  hasVoted(id) {
    const request = this.requests.find(r => r.id === id);
    if (!request) return false;
    return request.votedBy.includes(this._getSessionId());
  }

  _getSessionId() {
    let id = sessionStorage.getItem('vreq_session');
    if (!id) {
      id = Math.random().toString(36).substring(2);
      sessionStorage.setItem('vreq_session', id);
    }
    return id;
  }
}
