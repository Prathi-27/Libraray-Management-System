/**
 * Books Management Script
 */

let allBooks = [];

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthSession();
  await loadBooks();

  document.getElementById('search-input')?.addEventListener('input', filterBooks);
  document.getElementById('category-filter')?.addEventListener('change', filterBooks);

  document.getElementById('book-form')?.addEventListener('submit', handleSaveBook);
});

async function loadBooks() {
  try {
    const res = await ApiClient.request('/books');
    if (res.success) {
      allBooks = res.data || [];
      renderBooksTable(allBooks);
    }
  } catch (err) {
    showToast('Error loading books: ' + err.message, 'error');
  }
}

function filterBooks() {
  const searchTerm = document.getElementById('search-input').value.toLowerCase().trim();
  const category = document.getElementById('category-filter').value;

  const filtered = allBooks.filter(book => {
    const matchesSearch = (
      (book.title && book.title.toLowerCase().includes(searchTerm)) ||
      (book.author && book.author.toLowerCase().includes(searchTerm)) ||
      (book.isbn && book.isbn.toLowerCase().includes(searchTerm))
    );

    const matchesCategory = (category === 'ALL' || book.category === category);

    return matchesSearch && matchesCategory;
  });

  renderBooksTable(filtered);
}

function renderBooksTable(list) {
  const tbody = document.getElementById('books-tbody');
  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No matching books found in inventory.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(b => `
    <tr>
      <td style="font-family: monospace; font-size: 13px; font-weight: 600; color: var(--text-muted);">${escapeHtml(b.isbn)}</td>
      <td>
        <div style="font-weight: 700; color: var(--text-main); font-size: 15px;">${escapeHtml(b.title)}</div>
        <div style="font-size: 13px; color: var(--text-muted);">${escapeHtml(b.author)}</div>
      </td>
      <td><span style="font-size: 12px; font-weight: 600; background: #f1f5f9; padding: 4px 10px; border-radius: 4px; color: #334155;">${escapeHtml(b.category)}</span></td>
      <td>${escapeHtml(b.publisher || 'N/A')} (${b.publicationYear || ''})</td>
      <td style="font-weight: 600;">${escapeHtml(b.shelfNumber || 'A1')}</td>
      <td>
        <span style="font-weight: 700; color: ${b.availableQuantity > 0 ? '#059669' : '#dc2626'};">${b.availableQuantity}</span>
        <span style="color: var(--text-muted);">/ ${b.totalQuantity}</span>
      </td>
      <td>
        <div style="display: flex; gap: 6px;">
          <button class="btn btn-secondary btn-sm" onclick="viewBookDetails(${b.id})" title="View Details"><i data-lucide="eye" style="width: 14px; height: 14px;"></i></button>
          <button class="btn btn-secondary btn-sm" onclick="editBook(${b.id})" title="Edit Book"><i data-lucide="edit-3" style="width: 14px; height: 14px;"></i></button>
          <button class="btn btn-danger btn-sm" onclick="deleteBook(${b.id})" title="Delete Book"><i data-lucide="trash-2" style="width: 14px; height: 14px;"></i></button>
        </div>
      </td>
    </tr>
  `).join('');

  if (window.lucide) lucide.createIcons();
}

function openAddBookModal() {
  document.getElementById('book-form').reset();
  document.getElementById('book-id').value = '';
  document.getElementById('book-modal-title').textContent = 'Add New Book';
  document.getElementById('book-modal').classList.add('active');
}

function closeBookModal() {
  document.getElementById('book-modal').classList.remove('active');
}

function editBook(id) {
  const book = allBooks.find(b => b.id === id);
  if (!book) return;

  document.getElementById('book-id').value = book.id;
  document.getElementById('book-isbn').value = book.isbn || '';
  document.getElementById('book-title').value = book.title || '';
  document.getElementById('book-author').value = book.author || '';
  document.getElementById('book-category').value = book.category || 'Computer Science';
  document.getElementById('book-publisher').value = book.publisher || '';
  document.getElementById('book-year').value = book.publicationYear || 2024;
  document.getElementById('book-language').value = book.language || 'English';
  document.getElementById('book-shelf').value = book.shelfNumber || '';
  document.getElementById('book-total-qty').value = book.totalQuantity || 1;
  document.getElementById('book-avail-qty').value = book.availableQuantity || 1;

  document.getElementById('book-modal-title').textContent = 'Edit Book Details';
  document.getElementById('book-modal').classList.add('active');
}

async function handleSaveBook(e) {
  e.preventDefault();
  const id = document.getElementById('book-id').value;

  const totalQty = parseInt(document.getElementById('book-total-qty').value);
  const availQty = parseInt(document.getElementById('book-avail-qty').value);

  if (availQty > totalQty) {
    showToast('Available quantity cannot exceed total quantity', 'error');
    return;
  }

  const payload = {
    isbn: document.getElementById('book-isbn').value.trim(),
    title: document.getElementById('book-title').value.trim(),
    author: document.getElementById('book-author').value.trim(),
    category: document.getElementById('book-category').value,
    publisher: document.getElementById('book-publisher').value.trim(),
    publicationYear: parseInt(document.getElementById('book-year').value) || 2024,
    language: document.getElementById('book-language').value.trim(),
    shelfNumber: document.getElementById('book-shelf').value.trim(),
    totalQuantity: totalQty,
    availableQuantity: availQty
  };

  try {
    const method = id ? 'PUT' : 'POST';
    const endpoint = id ? `/books/${id}` : '/books';

    const res = await ApiClient.request(endpoint, {
      method,
      body: JSON.stringify(payload)
    });

    if (res.success) {
      showToast(res.message || 'Book saved successfully!', 'success');
      closeBookModal();
      await loadBooks();
    } else {
      showToast(res.error || 'Failed to save book', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteBook(id) {
  if (!confirm('Are you sure you want to delete this book from inventory?')) return;

  try {
    const res = await ApiClient.request(`/books/${id}`, { method: 'DELETE' });
    if (res.success) {
      showToast('Book removed successfully', 'success');
      await loadBooks();
    } else {
      showToast(res.error || 'Failed to delete book', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function viewBookDetails(id) {
  const b = allBooks.find(item => item.id === id);
  if (!b) return;

  const content = `
    <div style="display: flex; flex-direction: column; gap: 14px;">
      <div>
        <div style="font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Title</div>
        <div style="font-size: 18px; font-weight: 800; color: var(--text-main);">${escapeHtml(b.title)}</div>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <div>
          <div style="font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Author</div>
          <div style="font-weight: 600;">${escapeHtml(b.author)}</div>
        </div>
        <div>
          <div style="font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">ISBN</div>
          <div style="font-family: monospace; font-weight: 600;">${escapeHtml(b.isbn)}</div>
        </div>
        <div>
          <div style="font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Category</div>
          <div>${escapeHtml(b.category)}</div>
        </div>
        <div>
          <div style="font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Publisher</div>
          <div>${escapeHtml(b.publisher || 'N/A')} (${b.publicationYear || ''})</div>
        </div>
        <div>
          <div style="font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Shelf Location</div>
          <div style="font-weight: 700; color: var(--primary);">${escapeHtml(b.shelfNumber || 'N/A')}</div>
        </div>
        <div>
          <div style="font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Stock Availability</div>
          <div><strong>${b.availableQuantity}</strong> available / <strong>${b.totalQuantity}</strong> total</div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('book-details-content').innerHTML = content;
  document.getElementById('book-details-modal').classList.add('active');
}

function closeBookDetailsModal() {
  document.getElementById('book-details-modal').classList.remove('active');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
