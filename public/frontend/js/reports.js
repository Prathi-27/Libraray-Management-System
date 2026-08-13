/**
 * Reports & Analytics Controller
 */

onReady(async () => {
  await checkAuthSession();
  await loadReportsData();
});

async function loadReportsData() {
  try {
    const [dashRes, booksRes] = await Promise.all([
      ApiClient.request('/dashboard'),
      ApiClient.request('/books')
    ]);

    if (booksRes.success) {
      renderCategoryDistribution(booksRes.data || []);
      renderPopularTitles(booksRes.data || []);
    }

    if (dashRes.success && dashRes.data) {
      renderOverdueTable(dashRes.data.overdueList || []);
    }

  } catch (err) {
    showToast('Failed to load reports: ' + err.message, 'error');
  }
}

function renderCategoryDistribution(books) {
  const box = document.getElementById('category-distribution-box');
  if (!box) return;

  const cats = {};
  books.forEach(b => {
    const c = b.category || 'Uncategorized';
    cats[c] = (cats[c] || 0) + (b.totalQuantity || 1);
  });

  const totalAll = Object.values(cats).reduce((a, b) => a + b, 0) || 1;

  box.innerHTML = Object.entries(cats).map(([cat, qty]) => {
    const pct = Math.round((qty / totalAll) * 100);
    return `
      <div>
        <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; margin-bottom: 4px;">
          <span>${escapeHtml(cat)}</span>
          <span style="color: var(--text-muted);">${qty} books (${pct}%)</span>
        </div>
        <div style="width: 100%; height: 8px; background-color: #f1f5f9; border-radius: 4px; overflow: hidden;">
          <div style="width: ${pct}%; height: 100%; background-color: var(--primary);"></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderPopularTitles(books) {
  const box = document.getElementById('popular-books-box');
  if (!box) return;

  const top = [...books].sort((a, b) => (b.totalQuantity - b.availableQuantity) - (a.totalQuantity - a.availableQuantity)).slice(0, 5);

  box.innerHTML = top.map(b => {
    const issuedCount = b.totalQuantity - b.availableQuantity;
    return `
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background-color: #f8fafc; border-radius: 6px; border: 1px solid var(--border-color);">
        <div>
          <div style="font-weight: 700; font-size: 14px;">${escapeHtml(b.title)}</div>
          <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(b.author)} • ${escapeHtml(b.category)}</div>
        </div>
        <div style="text-align: right;">
          <span class="status-badge status-issued">${issuedCount} Active Borrows</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderOverdueTable(list) {
  const tbody = document.getElementById('overdue-tbody');
  if (!tbody) return;
  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No overdue books at present. All borrowings are on time!</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(tx => `
    <tr>
      <td style="font-family: monospace; font-weight: 600; color: var(--text-muted);">#TRX-${tx.id}</td>
      <td style="font-weight: 700; color: var(--text-main);">${escapeHtml(tx.bookTitle || 'Book ID ' + tx.bookId)}</td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(tx.memberName || 'Member ID ' + tx.memberId)}</div>
        <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(tx.memberEmail || '')}</div>
      </td>
      <td style="color: var(--danger); font-weight: 700;">${tx.dueDate || 'N/A'}</td>
      <td style="font-weight: 800; color: var(--danger);">₹${Number(tx.fine || 0).toFixed(2)}</td>
      <td>
        <span class="status-badge status-overdue">OVERDUE</span>
      </td>
    </tr>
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
