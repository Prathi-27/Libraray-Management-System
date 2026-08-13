/**
 * Transaction History Logic
 */

let allTransactions = [];

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthSession();
  await loadTransactions();

  document.getElementById('tx-search')?.addEventListener('input', filterTransactions);
  document.getElementById('status-filter')?.addEventListener('change', filterTransactions);
});

async function loadTransactions() {
  try {
    const res = await ApiClient.request('/transactions');
    if (res.success) {
      allTransactions = res.data || [];
      renderTransactionsTable(allTransactions);
    }
  } catch (err) {
    showToast('Failed to load transaction history: ' + err.message, 'error');
  }
}

function filterTransactions() {
  const q = document.getElementById('tx-search').value.toLowerCase().trim();
  const status = document.getElementById('status-filter').value;

  const filtered = allTransactions.filter(t => {
    const matchesQuery = (
      (t.bookTitle && t.bookTitle.toLowerCase().includes(q)) ||
      (t.memberName && t.memberName.toLowerCase().includes(q)) ||
      (t.bookIsbn && t.bookIsbn.toLowerCase().includes(q)) ||
      String(t.id).includes(q)
    );

    const matchesStatus = (status === 'ALL' || t.status === status);

    return matchesQuery && matchesStatus;
  });

  renderTransactionsTable(filtered);
}

function renderTransactionsTable(list) {
  const tbody = document.getElementById('tx-tbody');
  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No transaction logs match criteria.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(t => `
    <tr>
      <td style="font-family: monospace; font-size: 13px; font-weight: 600; color: var(--text-muted);">#TRX-${t.id}</td>
      <td>
        <div style="font-weight: 700; color: var(--text-main);">${escapeHtml(t.bookTitle || 'Book ID ' + t.bookId)}</div>
        <div style="font-size: 12px; color: var(--text-muted);">ISBN: ${escapeHtml(t.bookIsbn || 'N/A')}</div>
      </td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(t.memberName || 'Member ID ' + t.memberId)}</div>
        <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(t.memberEmail || '')}</div>
      </td>
      <td>${t.issueDate || 'N/A'}</td>
      <td>${t.dueDate || 'N/A'}</td>
      <td>${t.returnDate ? t.returnDate : '<span style="color: var(--text-muted); font-style: italic;">Pending</span>'}</td>
      <td style="font-weight: 700; color: ${t.fine > 0 ? 'var(--danger)' : 'var(--text-muted)'};">
        ₹${Number(t.fine || 0).toFixed(2)}
      </td>
      <td>
        <span class="status-badge status-${(t.status || 'ISSUED').toLowerCase()}">${t.status}</span>
      </td>
    </tr>
  `).join('');
}

function exportTransactionsCSV() {
  if (!allTransactions.length) {
    showToast('No transaction data to export', 'error');
    return;
  }

  const headers = ['Tx ID', 'Book Title', 'ISBN', 'Member Name', 'Member Email', 'Issue Date', 'Due Date', 'Return Date', 'Fine', 'Status'];
  const rows = allTransactions.map(t => [
    t.id,
    `"${(t.bookTitle || '').replace(/"/g, '""')}"`,
    `"${t.bookIsbn || ''}"`,
    `"${(t.memberName || '').replace(/"/g, '""')}"`,
    `"${t.memberEmail || ''}"`,
    t.issueDate || '',
    t.dueDate || '',
    t.returnDate || '',
    t.fine || 0,
    t.status || ''
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Library_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
