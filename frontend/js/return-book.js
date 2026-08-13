/**
 * Return Book Logic
 */

let issuedTransactions = [];
let selectedTx = null;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthSession();
  document.getElementById('return-date').value = new Date().toISOString().split('T')[0];
  await loadIssuedTransactions();

  document.getElementById('return-tx-select')?.addEventListener('change', handleTxSelect);
});

async function loadIssuedTransactions() {
  try {
    const res = await ApiClient.request('/transactions');
    if (res.success) {
      const allTx = res.data || [];
      issuedTransactions = allTx.filter(t => t.status === 'ISSUED' || t.status === 'OVERDUE');

      const select = document.getElementById('return-tx-select');
      select.innerHTML = '<option value="">-- Choose Active Issued Book --</option>' +
        issuedTransactions.map(t => `<option value="${t.id}">#TRX-${t.id} : ${escapeHtml(t.bookTitle)} (${escapeHtml(t.memberName)})</option>`).join('');
    }
  } catch (err) {
    showToast('Failed to load active borrowings: ' + err.message, 'error');
  }
}

function handleTxSelect() {
  const txId = Number(document.getElementById('return-tx-select').value);
  selectedTx = issuedTransactions.find(t => t.id === txId);

  const box = document.getElementById('return-details-box');
  if (!selectedTx) {
    box.style.display = 'none';
    document.getElementById('fine-overdue-days').textContent = '0 Days';
    document.getElementById('fine-amount').textContent = '₹0.00';
    return;
  }

  box.style.display = 'block';
  document.getElementById('ret-book-title').textContent = selectedTx.bookTitle;
  document.getElementById('ret-member-name').textContent = selectedTx.memberName;
  document.getElementById('ret-issue-date').textContent = selectedTx.issueDate;
  document.getElementById('ret-due-date').textContent = selectedTx.dueDate;

  calculateFine(selectedTx.dueDate);
}

function calculateFine(dueDateStr) {
  const today = new Date();
  today.setHours(0,0,0,0);

  const due = new Date(dueDateStr);
  due.setHours(0,0,0,0);

  const diffTime = today - due;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays > 0) {
    const fine = diffDays * 5;
    document.getElementById('fine-overdue-days').textContent = `${diffDays} Days`;
    document.getElementById('fine-amount').textContent = `₹${fine.toFixed(2)}`;
  } else {
    document.getElementById('fine-overdue-days').textContent = '0 Days (On Time)';
    document.getElementById('fine-amount').textContent = '₹0.00';
  }
}

async function executeReturn() {
  if (!selectedTx) return;

  try {
    const res = await ApiClient.request('/transactions/return', {
      method: 'POST',
      body: JSON.stringify({ transactionId: selectedTx.id })
    });

    if (res.success) {
      showToast('Book checked in and transaction completed!', 'success');
      setTimeout(() => {
        window.location.href = 'transactions.html';
      }, 1000);
    } else {
      showToast(res.error || 'Failed to complete return', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
