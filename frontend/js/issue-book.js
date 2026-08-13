/**
 * Issue Book Logic
 */

let availableBooks = [];
let activeMembers = [];

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthSession();
  setupDates();
  await loadDropdowns();

  document.getElementById('issue-book-id')?.addEventListener('change', updatePreview);
  document.getElementById('issue-member-id')?.addEventListener('change', updatePreview);
  document.getElementById('issue-book-form')?.addEventListener('submit', handleIssueSubmit);
});

function setupDates() {
  const today = new Date();
  const due = new Date();
  due.setDate(today.getDate() + 14);

  document.getElementById('issue-date').value = today.toISOString().split('T')[0];
  document.getElementById('due-date').value = due.toISOString().split('T')[0];
}

async function loadDropdowns() {
  try {
    const [booksRes, membersRes] = await Promise.all([
      ApiClient.request('/books'),
      ApiClient.request('/members')
    ]);

    if (booksRes.success) availableBooks = booksRes.data || [];
    if (membersRes.success) activeMembers = membersRes.data || [];

    const bookSelect = document.getElementById('issue-book-id');
    bookSelect.innerHTML = '<option value="">-- Choose Book --</option>' +
      availableBooks.map(b => `<option value="${b.id}" ${b.availableQuantity <= 0 ? 'disabled' : ''}>${escapeHtml(b.title)} (${b.availableQuantity} available)</option>`).join('');

    const memberSelect = document.getElementById('issue-member-id');
    memberSelect.innerHTML = '<option value="">-- Choose Member --</option>' +
      activeMembers.map(m => `<option value="${m.id}">${escapeHtml(m.fullName)} (${escapeHtml(m.department)})</option>`).join('');

  } catch (err) {
    showToast('Failed to load catalog data: ' + err.message, 'error');
  }
}

function updatePreview() {
  const bookId = Number(document.getElementById('issue-book-id').value);
  const memberId = Number(document.getElementById('issue-member-id').value);

  const book = availableBooks.find(b => b.id === bookId);
  const member = activeMembers.find(m => m.id === memberId);

  document.getElementById('prev-book-title').textContent = book ? book.title : '-';
  document.getElementById('prev-book-stock').textContent = book ? `${book.availableQuantity} left out of ${book.totalQuantity}` : '-';
  document.getElementById('prev-member-name').textContent = member ? member.fullName : '-';
  document.getElementById('prev-member-dept').textContent = member ? member.department : '-';
}

async function handleIssueSubmit(e) {
  e.preventDefault();

  const bookId = document.getElementById('issue-book-id').value;
  const memberId = document.getElementById('issue-member-id').value;

  if (!bookId || !memberId) {
    showToast('Please select both a book and a member', 'error');
    return;
  }

  try {
    const res = await ApiClient.request('/transactions/issue', {
      method: 'POST',
      body: JSON.stringify({ bookId, memberId })
    });

    if (res.success) {
      showToast('Book issued successfully!', 'success');
      setTimeout(() => {
        window.location.href = 'transactions.html';
      }, 1000);
    } else {
      showToast(res.error || 'Failed to issue book', 'error');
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
