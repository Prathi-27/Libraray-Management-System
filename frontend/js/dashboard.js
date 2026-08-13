/**
 * Dashboard Controller
 */

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthSession();
  await loadDashboardData();
});

async function loadDashboardData() {
  try {
    const res = await ApiClient.request('/dashboard');
    if (res.success && res.data) {
      const d = res.data;
      document.getElementById('stat-total-books').textContent = d.totalBooks || 0;
      document.getElementById('stat-avail-books').textContent = d.availableBooks || 0;
      document.getElementById('stat-issued-books').textContent = d.issuedBooks || 0;
      document.getElementById('stat-total-members').textContent = d.totalMembers || 0;
      document.getElementById('stat-overdue-books').textContent = d.overdueBooks || 0;
      document.getElementById('stat-total-fines').textContent = `₹${Number(d.totalFine || 0).toFixed(2)}`;

      renderRecentTransactions(d.recentTransactions || []);
    }
  } catch (err) {
    showToast('Failed to load dashboard data: ' + err.message, 'error');
  }
}

function renderRecentTransactions(list) {
  const tbody = document.getElementById('recent-transactions-tbody');
  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No recent activity recorded.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(tx => `
    <tr>
      <td style="font-family: monospace; font-weight: 600; color: var(--text-muted);">#TRX-${tx.id}</td>
      <td>
        <div style="font-weight: 600; color: var(--text-main);">${escapeHtml(tx.bookTitle || 'Book ID ' + tx.bookId)}</div>
        <div style="font-size: 12px; color: var(--text-muted);">ISBN: ${escapeHtml(tx.bookIsbn || 'N/A')}</div>
      </td>
      <td>
        <div style="font-weight: 500;">${escapeHtml(tx.memberName || 'Member ID ' + tx.memberId)}</div>
        <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(tx.memberEmail || '')}</div>
      </td>
      <td>${tx.issueDate || 'N/A'}</td>
      <td>${tx.dueDate || 'N/A'}</td>
      <td>
        <span class="status-badge status-${(tx.status || 'ISSUED').toLowerCase()}">${tx.status}</span>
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
