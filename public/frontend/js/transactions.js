/**
 * Transactions Controller
 */

let allTransactions = [];

onReady(async () => {
  await checkAuthSession();
  await loadTransactions();

  document.getElementById('tx-search-input')?.addEventListener('input', filterTransactions);
  document.getElementById('tx-status-filter')?.addEventListener('change', filterTransactions);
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
  const query = document.getElementById('tx-search-input').value.toLowerCase().trim();
  const status = document.getElementById('tx-status-filter').value;

  const filtered = allTransactions.filter(tx => {
    const matchesQuery = (
      (tx.bookTitle && tx.bookTitle.toLowerCase().includes(query)) ||
      (tx.memberName && tx.memberName.toLowerCase().includes(query)) ||
      (String(tx.id).includes(query))
    );

    const matchesStatus = (status === 'ALL' || tx.status === status);

    return matchesQuery && matchesStatus;
  });

  renderTransactionsTable(filtered);
}

function renderTransactionsTable(list) {
  const tbody = document.getElementById('tx-tbody');
  if (!tbody) return;
  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No transaction logs match query.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(tx => `
    <tr>
      <td style="font-family: monospace; font-weight: 600; color: var(--text-muted);">#TRX-${tx.id}</td>
      <td style="font-weight: 700; color: var(--text-main);">${escapeHtml(tx.bookTitle || 'Book #' + tx.bookId)}</td>
      <td style="font-weight: 500;">${escapeHtml(tx.memberName || 'Member #' + tx.memberId)}</td>
      <td>${tx.issueDate || 'N/A'}</td>
      <td>${tx.dueDate || 'N/A'}</td>
      <td>${tx.returnDate ? tx.returnDate : '<span style="color: var(--text-muted);">-</span>'}</td>
      <td style="font-weight: 700; color: ${tx.fine > 0 ? 'var(--danger)' : 'var(--text-main)'};">
        ₹${Number(tx.fine || 0).toFixed(2)}
      </td>
      <td>
        <span class="status-badge status-${(tx.status || 'ISSUED').toLowerCase()}">${tx.status}</span>
      </td>
    </tr>
  `).join('');
}

function exportTransactionsCSV() {
  if (!allTransactions || allTransactions.length === 0) {
    showToast('No transactions to export', 'error');
    return;
  }

  const headers = ['Tx ID', 'Book Title', 'Member Name', 'Issue Date', 'Due Date', 'Return Date', 'Fine Amount', 'Status'];
  const rows = allTransactions.map(t => [
    t.id,
    `"${(t.bookTitle || '').replace(/"/g, '""')}"`,
    `"${(t.memberName || '').replace(/"/g, '""')}"`,
    t.issueDate,
    t.dueDate,
    t.returnDate || '',
    t.fine || 0,
    t.status
  ]);

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `library_transactions_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('Transactions exported to CSV', 'success');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
