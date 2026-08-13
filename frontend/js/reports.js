/**
 * Analytics & Reports Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthSession();
  await loadReports();
});

async function loadReports() {
  try {
    const [txRes, booksRes] = await Promise.all([
      ApiClient.request('/transactions'),
      ApiClient.request('/books')
    ]);

    const txs = txRes.success ? (txRes.data || []) : [];
    const books = booksRes.success ? (booksRes.data || []) : [];

    renderOverdueReport(txs);
    renderPopularBooks(txs, books);
    renderCategoryDistribution(books);
  } catch (err) {
    showToast('Failed to load analytical reports: ' + err.message, 'error');
  }
}

function renderOverdueReport(txs) {
  const tbody = document.getElementById('overdue-tbody');
  const overdues = txs.filter(t => t.status === 'OVERDUE');

  if (!overdues.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state" style="color: var(--success); font-weight: 600;">Great news! No overdue transactions currently outstanding.</td></tr>';
    return;
  }

  tbody.innerHTML = overdues.map(t => `
    <tr>
      <td style="font-family: monospace; font-weight: 600;">#TRX-${t.id}</td>
      <td style="font-weight: 700;">${escapeHtml(t.bookTitle)}</td>
      <td>${escapeHtml(t.memberName)}</td>
      <td style="color: var(--danger); font-weight: 700;">${t.dueDate}</td>
      <td style="font-weight: 800; color: var(--danger);">₹${Number(t.fine || 0).toFixed(2)}</td>
      <td><span class="status-badge status-overdue">OVERDUE</span></td>
    </tr>
  `).join('');
}

function renderPopularBooks(txs, books) {
  const container = document.getElementById('popular-books-list');

  const countMap = {};
  txs.forEach(t => {
    countMap[t.bookTitle] = (countMap[t.bookTitle] || 0) + 1;
  });

  const sorted = Object.entries(countMap).sort((a, b) => b[1] - a[1]).slice(0, 5);

  if (!sorted.length) {
    container.innerHTML = '<div class="empty-state">No checkout history available yet.</div>';
    return;
  }

  container.innerHTML = sorted.map(([title, count], idx) => `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #f8fafc; border-radius: 6px; border: 1px solid var(--border-color);">
      <div style="display: flex; align-items: center; gap: 10px;">
        <span style="font-size: 13px; font-weight: 800; color: var(--primary); background: #eff6ff; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 50%;">${idx + 1}</span>
        <span style="font-size: 14px; font-weight: 600; color: var(--text-main);">${escapeHtml(title)}</span>
      </div>
      <span style="font-size: 12px; font-weight: 700; color: var(--text-muted);">${count} Borrowings</span>
    </div>
  `).join('');
}

function renderCategoryDistribution(books) {
  const container = document.getElementById('category-summary-list');

  const catMap = {};
  books.forEach(b => {
    catMap[b.category] = (catMap[b.category] || 0) + (b.totalQuantity || 1);
  });

  const sorted = Object.entries(catMap).sort((a, b) => b[1] - a[1]);

  if (!sorted.length) {
    container.innerHTML = '<div class="empty-state">No book catalog data available.</div>';
    return;
  }

  container.innerHTML = sorted.map(([cat, total]) => `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #f8fafc; border-radius: 6px; border: 1px solid var(--border-color);">
      <span style="font-weight: 600; font-size: 14px; color: var(--text-main);">${escapeHtml(cat)}</span>
      <span style="font-weight: 700; font-size: 13px; color: var(--primary);">${total} Copies</span>
    </div>
  `).join('');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
