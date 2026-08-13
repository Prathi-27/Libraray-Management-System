/**
 * Member Management Script
 */

let allMembers = [];

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthSession();
  await loadMembers();

  document.getElementById('member-search')?.addEventListener('input', filterMembers);
  document.getElementById('member-form')?.addEventListener('submit', handleSaveMember);
});

async function loadMembers() {
  try {
    const res = await ApiClient.request('/members');
    if (res.success) {
      allMembers = res.data || [];
      renderMembersTable(allMembers);
    }
  } catch (err) {
    showToast('Error loading members: ' + err.message, 'error');
  }
}

function filterMembers() {
  const q = document.getElementById('member-search').value.toLowerCase().trim();
  const filtered = allMembers.filter(m => (
    (m.fullName && m.fullName.toLowerCase().includes(q)) ||
    (m.email && m.email.toLowerCase().includes(q)) ||
    (m.department && m.department.toLowerCase().includes(q))
  ));
  renderMembersTable(filtered);
}

function renderMembersTable(list) {
  const tbody = document.getElementById('members-tbody');
  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No members found.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(m => `
    <tr>
      <td style="font-family: monospace; font-size: 13px; font-weight: 600; color: var(--text-muted);">#MEM-${m.id}</td>
      <td>
        <div style="font-weight: 700; color: var(--text-main); font-size: 15px;">${escapeHtml(m.fullName)}</div>
        <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(m.email)}</div>
      </td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(m.department)}</div>
        <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(m.course || '')}</div>
      </td>
      <td>${escapeHtml(m.year || '3rd Year')}</td>
      <td>${escapeHtml(m.phone || 'N/A')}</td>
      <td>
        <span class="status-badge status-${(m.status || 'ACTIVE').toLowerCase()}">${m.status}</span>
      </td>
      <td>
        <div style="display: flex; gap: 6px;">
          <button class="btn btn-secondary btn-sm" onclick="editMember(${m.id})" title="Edit Member"><i data-lucide="edit-3" style="width: 14px; height: 14px;"></i></button>
          <button class="btn btn-danger btn-sm" onclick="deleteMember(${m.id})" title="Delete Member"><i data-lucide="trash-2" style="width: 14px; height: 14px;"></i></button>
        </div>
      </td>
    </tr>
  `).join('');

  if (window.lucide) lucide.createIcons();
}

function openAddMemberModal() {
  document.getElementById('member-form').reset();
  document.getElementById('member-id').value = '';
  document.getElementById('member-modal-title').textContent = 'Add New Member';
  document.getElementById('member-modal').classList.add('active');
}

function closeMemberModal() {
  document.getElementById('member-modal').classList.remove('active');
}

function editMember(id) {
  const m = allMembers.find(item => item.id === id);
  if (!m) return;

  document.getElementById('member-id').value = m.id;
  document.getElementById('member-name').value = m.fullName || '';
  document.getElementById('member-email').value = m.email || '';
  document.getElementById('member-phone').value = m.phone || '';
  document.getElementById('member-dept').value = m.department || 'Computer Science & Eng';
  document.getElementById('member-course').value = m.course || '';
  document.getElementById('member-year').value = m.year || '';
  document.getElementById('member-status').value = m.status || 'ACTIVE';
  document.getElementById('member-address').value = m.address || '';

  document.getElementById('member-modal-title').textContent = 'Edit Member Profile';
  document.getElementById('member-modal').classList.add('active');
}

async function handleSaveMember(e) {
  e.preventDefault();
  const id = document.getElementById('member-id').value;

  const payload = {
    fullName: document.getElementById('member-name').value.trim(),
    email: document.getElementById('member-email').value.trim(),
    phone: document.getElementById('member-phone').value.trim(),
    department: document.getElementById('member-dept').value,
    course: document.getElementById('member-course').value.trim(),
    year: document.getElementById('member-year').value.trim(),
    status: document.getElementById('member-status').value,
    address: document.getElementById('member-address').value.trim()
  };

  try {
    const method = id ? 'PUT' : 'POST';
    const endpoint = id ? `/members/${id}` : '/members';

    const res = await ApiClient.request(endpoint, {
      method,
      body: JSON.stringify(payload)
    });

    if (res.success) {
      showToast(res.message || 'Member saved successfully!', 'success');
      closeMemberModal();
      await loadMembers();
    } else {
      showToast(res.error || 'Failed to save member', 'error');
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteMember(id) {
  if (!confirm('Are you sure you want to delete this member profile?')) return;

  try {
    const res = await ApiClient.request(`/members/${id}`, { method: 'DELETE' });
    if (res.success) {
      showToast('Member deleted successfully', 'success');
      await loadMembers();
    } else {
      showToast(res.error || 'Failed to delete member', 'error');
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
