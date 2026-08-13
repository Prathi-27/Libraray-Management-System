/**
 * Return Book Logic
 */

let activeTransactions = [];

onReady(async () => {
  await checkAuthSession();
  setupReturnDate();
  await loadActiveTransactions();

  document.getElementById('return-tx-id')?.addEventListener('change', updateReturnPreview);
  document.getElementById('return-book-form')?.addEventListener('submit', handleReturnSubmit);
});

function setupReturnDate() {
  const returnInput = document.getElementById('return-date');
  if (returnInput) returnInput.value = new Date().toISOString().split('T')[0];
}

async function loadActiveTransactions() {
  try {
    const res = await ApiClient.request('/transactions');
    if (res.success) {
      allTx = res.data || [];
      activeTransactions = allTx.filter(t => t.status === 'ISSUED' || t.status === 'OVERDUE');

      const txSelect = document.getElementById('return-tx-id');
      if (txSelect) {
        txSelect.innerHTML = '<option value="">-- Select Active Transaction --</option>' +
          activeTransactions.map(t => `<option value="${t.id}">#TRX-${t.id}: ${escapeHtml(t.bookTitle)} borrowed by ${escapeHtml(t.memberName)} (${t.status})</option>`).join('');
      }
    }
  } catch (err) {
    showToast('Failed to load transaction history: ' + err.message, 'error');
  }
}

function updateReturnPreview() {
  const txId = Number(document.getElementById('return-tx-id').value);
  const tx = activeTransactions.find(t => t.id === txId);

  const retBookTitle = document.getElementById('ret-book-title');
  const retMemberName = document.getElementById('ret-member-name');
  const retIssueDate = document.getElementById('ret-issue-date');
  const retDueDate = document.getElementById('ret-due-date');
  const retFine = document.getElementById('ret-fine-amount');

  if (!tx) {
    if (retBookTitle) retBookTitle.textContent = '-';
    if (retMemberName) retMemberName.textContent = '-';
    if (retIssueDate) retIssueDate.textContent = '-';
    if (retDueDate) retDueDate.textContent = '-';
    if (retFine) retFine.textContent = '₹0.00';
    return;
  }

  if (retBookTitle) retBookTitle.textContent = tx.bookTitle || 'Book ID ' + tx.bookId;
  if (retMemberName) retMemberName.textContent = tx.memberName || 'Member ID ' + tx.memberId;
  if (retIssueDate) retIssueDate.textContent = tx.issueDate || 'N/A';
  if (retDueDate) retDueDate.textContent = tx.dueDate || 'N/A';

  // Calculate fine: ₹5 per day past due date
  const today = new Date();
  const due = new Date(tx.dueDate);
  let fine = 0;

  if (today > due) {
    const diffTime = Math.abs(today - due);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    fine = diffDays * 5;
  }

  if (retFine) {
    retFine.textContent = `₹${fine.toFixed(2)}`;
    retFine.style.color = fine > 0 ? 'var(--danger)' : 'var(--success)';
  }
}

async function handleReturnSubmit(e) {
  e.preventDefault();
  const transactionId = document.getElementById('return-tx-id').value;

  if (!transactionId) {
    showToast('Please select a valid borrowing transaction', 'error');
    return;
  }

  try {
    const res = await ApiClient.request('/transactions/return', {
      method: 'POST',
      body: JSON.stringify({ transactionId })
    });

    if (res.success) {
      showToast('Book return processed successfully!', 'success');
      setTimeout(() => {
        window.location.href = 'transactions.html';
      }, 1000);
    } else {
      showToast(res.error || 'Failed to process return', 'error');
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
