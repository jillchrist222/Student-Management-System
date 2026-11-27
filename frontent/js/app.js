const BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? 'http://localhost:8080'
  : 'https://student-management-system-otwn.onrender.com';
const LOGIN_PAGE = 'login.html';
const INDEX_PAGE = 'index.html';
const PAGE_SIZE = 10;

window.logout = function () {
  sessionStorage.removeItem('jwtToken');
  sessionStorage.removeItem('teacherName');
  localStorage.removeItem('jwtToken');
  localStorage.removeItem('teacherName');
  window.location.href = LOGIN_PAGE;
};

function getToken() {
  const raw = sessionStorage.getItem('jwtToken');
  if (!raw) return null;
  return raw.replace(/^Bearer\s+/i, '').trim() || null;
}

function checkDashboardSession() {
  if (!getToken()) {
    window.location.href = LOGIN_PAGE;
    return false;
  }
  return true;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderLoggedInTeacher() {
  const nameEl = document.getElementById('teacher-name-display');
  if (!nameEl) return;
  const teacherName = sessionStorage.getItem('teacherName') || 'Teacher';
  nameEl.textContent = `Welcome, ${teacherName}`;
}

let loadedStudents = [];
let filteredStudents = [];
let currentPage = 1;

// ==========================================
// 1. LOGIN (OTP / PASSWORD) & REGISTER (login.html)
// ==========================================
function initLoginPage() {
  // Always start fresh on login.html so rerunning/reopening shows the login page
  sessionStorage.removeItem('jwtToken');
  sessionStorage.removeItem('teacherName');
  localStorage.removeItem('jwtToken');
  localStorage.removeItem('teacherName');

  const authForm = document.getElementById('auth-form');
  const toggleBtn = document.getElementById('toggle-auth') || document.getElementById('toggle-register');
  const toggleMsg = document.getElementById('toggle-msg') || document.getElementById('toggle-text');
  const authTitle = document.getElementById('auth-title');
  const statusEl = document.getElementById('auth-status') || document.getElementById('auth-message');

  const btnPassMode = document.getElementById('btn-mode-password') || document.getElementById('tab-pass');
  const btnOtpMode = document.getElementById('btn-mode-otp') || document.getElementById('tab-otp');

  const nameGroup = document.getElementById('name-group');
  const usernameGroup = document.getElementById('username-group');
  const passwordGroup = document.getElementById('password-group');
  const otpGroup = document.getElementById('otp-group');
  const registerFields = document.getElementById('register-fields');
  const passwordLoginBox = document.getElementById('password-login-box');
  const otpLoginBox = document.getElementById('otp-login-box');

  const nameInput = document.getElementById('name') || document.getElementById('reg-name');
  const usernameInput = document.getElementById('username') || document.getElementById('reg-username');
  const phoneInput = document.getElementById('phone') || document.getElementById('otp-phone') || document.getElementById('reg-phone');
  const identifierInput = document.getElementById('login-identifier');
  const passwordInput = document.getElementById('password') || document.getElementById('login-password') || document.getElementById('reg-password');
  const otpInput = document.getElementById('otp') || document.getElementById('otp-code');

  const sendOtpBtn = document.getElementById('send-otp-btn');
  const submitBtn = document.getElementById('submit-btn');

  let isLogin = true;
  let loginMethod = passwordLoginBox ? 'password' : 'otp';
  let otpSent = false;

  function setStatus(message, isError = false) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.style.color = isError ? '#dc2626' : '#0369a1';
  }

  function applyModeUI() {
    otpSent = false;
    setStatus('');
    if (otpInput) otpInput.value = '';

    if (!isLogin) {
      if (authTitle) authTitle.innerText = 'Teacher Registration';
      if (registerFields) registerFields.style.display = 'block';
      if (passwordLoginBox) passwordLoginBox.style.display = 'none';
      if (otpLoginBox) otpLoginBox.style.display = 'none';

      if (nameGroup) nameGroup.style.display = 'block';
      if (usernameGroup) usernameGroup.style.display = 'block';
      if (passwordGroup) passwordGroup.style.display = 'block';
      if (otpGroup) otpGroup.style.display = 'none';

      if (nameInput) nameInput.required = true;
      if (usernameInput) usernameInput.required = true;
      if (passwordInput) passwordInput.required = true;
      if (otpInput) otpInput.required = false;

      if (sendOtpBtn) sendOtpBtn.style.display = 'none';
      if (submitBtn) {
        submitBtn.style.display = 'block';
        submitBtn.innerText = 'Register';
      }
      if (toggleMsg) toggleMsg.innerText = 'Already have an account?';
      if (toggleBtn) toggleBtn.innerText = 'Login';
      return;
    }

    if (registerFields) registerFields.style.display = 'none';
    if (nameGroup) nameGroup.style.display = 'none';
    if (usernameGroup) usernameGroup.style.display = 'none';
    if (nameInput) nameInput.required = false;
    if (usernameInput) usernameInput.required = false;
    if (toggleMsg) toggleMsg.innerText = "Don't have an account?";
    if (toggleBtn) toggleBtn.innerText = 'Register';

    if (loginMethod === 'password' && passwordLoginBox) {
      btnPassMode?.classList.add('active');
      btnOtpMode?.classList.remove('active');
      if (authTitle) authTitle.innerText = 'Teacher Login';
      passwordLoginBox.style.display = 'block';
      if (otpLoginBox) otpLoginBox.style.display = 'none';
      if (sendOtpBtn) sendOtpBtn.style.display = 'none';
      if (submitBtn) {
        submitBtn.style.display = 'block';
        submitBtn.innerText = 'Login with Password';
      }
    } else {
      btnOtpMode?.classList.add('active');
      btnPassMode?.classList.remove('active');
      if (authTitle) authTitle.innerText = 'Teacher Login (Phone + OTP)';
      if (passwordLoginBox) passwordLoginBox.style.display = 'none';
      if (otpLoginBox) otpLoginBox.style.display = 'block';
      if (passwordGroup) passwordGroup.style.display = 'none';
      if (otpGroup) otpGroup.style.display = otpLoginBox ? 'block' : 'none';
      if (passwordInput) passwordInput.required = false;
      if (otpInput) otpInput.required = false;

      if (sendOtpBtn) {
        sendOtpBtn.style.display = 'block';
        sendOtpBtn.innerText = 'Send OTP';
      }
      if (submitBtn) {
        submitBtn.style.display = otpLoginBox ? 'block' : 'none';
        submitBtn.innerText = 'Verify & Login';
      }
    }
  }

  applyModeUI();

  btnPassMode?.addEventListener('click', () => {
    isLogin = true;
    loginMethod = 'password';
    applyModeUI();
  });

  btnOtpMode?.addEventListener('click', () => {
    isLogin = true;
    loginMethod = 'otp';
    applyModeUI();
  });

  toggleBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    isLogin = !isLogin;
    applyModeUI();
  });

  sendOtpBtn?.addEventListener('click', async () => {
    const phone = phoneInput ? phoneInput.value.trim() : '';
    if (!phone) {
      setStatus('Please enter your registered phone number first.', true);
      phoneInput?.focus();
      return;
    }

    sendOtpBtn.disabled = true;
    sendOtpBtn.innerText = 'Sending OTP...';
    setStatus('');

    try {
      const res = await fetch(`${BASE_URL}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });

      const text = await res.text();
      if (res.ok) {
        otpSent = true;
        if (otpGroup) otpGroup.style.display = 'block';
        if (otpInput) {
          otpInput.required = true;
          otpInput.focus();
        }
        if (submitBtn) {
          submitBtn.style.display = 'block';
          submitBtn.innerText = 'Verify & Login';
        }
        sendOtpBtn.innerText = 'Resend OTP';
        setStatus(text || 'OTP sent to your phone number.');
      } else {
        setStatus(text || `Could not send OTP (${res.status}).`, true);
      }
    } catch (err) {
      console.error('Send OTP error:', err);
      setStatus('Cannot connect to Spring Boot backend at http://localhost:8080', true);
    } finally {
      sendOtpBtn.disabled = false;
    }
  });

  function handleAuthSuccess(rawResponse, fallbackLabel) {
    let token = null;
    let teacherName = fallbackLabel || 'Teacher';

    try {
      const data = JSON.parse(rawResponse);
      if (typeof data === 'string') {
        token = data;
      } else if (data && typeof data === 'object') {
        token = data.token || data.accessToken || data.jwt || data.jwtToken || null;
        teacherName = data.name || data.username || teacherName;
      }
    } catch (_) {
      token = rawResponse;
    }

    token = token ? String(token).replace(/^Bearer\s+/i, '').trim() : '';
    if (!token) {
      setStatus('Authenticated, but token was missing from backend response.', true);
      return;
    }

    sessionStorage.setItem('jwtToken', token);
    sessionStorage.setItem('teacherName', String(teacherName).trim() || 'Teacher');
    window.location.href = INDEX_PAGE;
  }

  authForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!isLogin) {
      const name = nameInput ? nameInput.value.trim() : '';
      const username = usernameInput ? usernameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const password = passwordInput ? passwordInput.value.trim() : '';

      try {
        const res = await fetch(`${BASE_URL}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, username, phone, password })
        });

        const responseText = await res.text();
        if (res.ok) {
          alert('Registration successful! Now login with your account.');
          isLogin = true;
          applyModeUI();
          if (phoneInput && phone) phoneInput.value = phone;
          if (identifierInput && (phone || username)) identifierInput.value = phone || username;
        } else {
          alert(`Registration failed (${res.status}): ${responseText || 'Unable to register'}`);
        }
      } catch (err) {
        console.error('Register error:', err);
        alert('Cannot connect to Spring Boot backend at http://localhost:8080');
      }
      return;
    }

    if (loginMethod === 'password' && passwordLoginBox) {
      const identifier = identifierInput ? identifierInput.value.trim() : '';
      const password = passwordInput ? passwordInput.value : '';

      if (!identifier || !password) {
        setStatus('Please enter your phone/username and password.', true);
        return;
      }

      try {
        const res = await fetch(`${BASE_URL}/api/auth/login-pass`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password })
        });

        const responseText = await res.text();
        if (res.ok) {
          handleAuthSuccess(responseText, identifier);
        } else {
          setStatus(responseText || `Login failed (${res.status}).`, true);
        }
      } catch (err) {
        console.error('Password login error:', err);
        setStatus('Cannot connect to Spring Boot backend at http://localhost:8080', true);
      }
      return;
    }

    const phone = phoneInput ? phoneInput.value.trim() : '';
    const otp = otpInput ? otpInput.value.trim() : '';
    if (!phone || !otpSent || !otp) {
      setStatus('Enter your phone number, click "Send OTP", and enter the OTP code.', true);
      return;
    }

    try {
      const res = await fetch(`${BASE_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp })
      });

      const responseText = await res.text();
      if (res.ok) {
        handleAuthSuccess(responseText, phone);
      } else {
        setStatus(responseText || `OTP verification failed (${res.status}).`, true);
      }
    } catch (err) {
      console.error('Verify OTP error:', err);
      setStatus('Cannot connect to Spring Boot backend at http://localhost:8080', true);
    }
  });
}

// ==========================================
// 2. DASHBOARD PAGE (index.html)
// ==========================================
async function loadStudents() {
  const token = getToken();
  if (!token) {
    window.location.href = LOGIN_PAGE;
    return;
  }

  const classEl = document.getElementById('filter-class');
  const sectionEl = document.getElementById('filter-section');
  const classVal = classEl ? classEl.value : '';
  const sectionVal = sectionEl ? sectionEl.value : '';

  let url = `${BASE_URL}/api/students`;
  const params = new URLSearchParams();
  if (classVal) params.append('studentClass', classVal);
  if (sectionVal) params.append('section', sectionVal);
  if (params.toString()) url += `?${params.toString()}`;

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (res.status === 401 || res.status === 403) {
      const errBody = await res.text();
      alert(`Session rejected by backend (${res.status}): ${errBody || 'Unauthorized'}. Returning to login.`);
      window.logout();
      return;
    }

    if (res.ok) {
      loadedStudents = await res.json();
      window.filterBySearch();
    } else {
      const errBody = await res.text();
      console.error('Failed to load students:', res.status, errBody);
    }
  } catch (err) {
    console.error('Network error loading students:', err);
  }
}

window.loadStudents = loadStudents;

function getFilteredStudents() {
  const searchInput = document.getElementById('search-name');
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

  return loadedStudents.filter((s) => {
    if (!query) return true;
    return (
      (s.name && s.name.toLowerCase().includes(query)) ||
      String(s.id ?? '').toLowerCase().includes(query) ||
      String(s.parentMobile ?? '').toLowerCase().includes(query)
    );
  });
}

window.filterBySearch = function () {
  currentPage = 1;
  filteredStudents = getFilteredStudents();
  renderCurrentPage();
};

window.goToStudentPage = function (pageNumber) {
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  if (pageNumber < 1 || pageNumber > totalPages) return;
  currentPage = pageNumber;
  renderCurrentPage();
};

function renderCurrentPage() {
  const totalItems = filteredStudents.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageStudents = filteredStudents.slice(startIndex, startIndex + PAGE_SIZE);

  renderStudentTable(pageStudents);
  renderPaginationControls(totalItems, totalPages, startIndex, pageStudents.length);
}

function renderStudentTable(students) {
  const tbody = document.getElementById('student-list');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (!students || students.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: #64748b; padding: 20px;">No students found matching criteria</td></tr>`;
    return;
  }

  students.forEach((s) => {
    const safeId = Number(s.id);
    tbody.innerHTML += `
      <tr>
        <td>${escapeHtml(s.id)}</td>
        <td><strong>${escapeHtml(s.name)}</strong></td>
        <td>Class ${escapeHtml(s.studentClass)}</td>
        <td><span style="background: #e0f2fe; color: #0369a1; padding: 3px 8px; border-radius: 4px; font-weight: 600; font-size: 12px;">${escapeHtml(s.section)}</span></td>
        <td>${escapeHtml(s.parentMobile)}</td>
        <td>
          <button type="button" onclick="window.openEditModal(${safeId})" class="action-btn btn-edit">Edit</button>
          <button type="button" onclick="window.deleteStudent(${safeId})" class="action-btn btn-delete">Delete</button>
        </td>
      </tr>
    `;
  });
}

function renderPaginationControls(totalItems, totalPages, startIndex, currentCount) {
  let pager = document.getElementById('pagination-controls');
  const tbody = document.getElementById('student-list');
  const table = tbody?.closest('table');

  if (!pager && table && table.parentElement) {
    pager = document.createElement('div');
    pager.id = 'pagination-controls';
    pager.style.cssText =
      'display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; margin-top:14px; font-size:13px; color:#334155;';
    table.parentElement.appendChild(pager);
  }

  if (!pager) return;

  if (totalItems === 0) {
    pager.innerHTML = '';
    return;
  }

  const fromNum = startIndex + 1;
  const toNum = startIndex + currentCount;

  let pageButtons = '';
  for (let p = 1; p <= totalPages; p++) {
    const activeStyle =
      p === currentPage
        ? 'background:#0284c7; color:#fff; border-color:#0284c7;'
        : 'background:#f0f9ff; color:#0369a1; border-color:#7dd3fc;';
    pageButtons += `
      <button type="button" onclick="window.goToStudentPage(${p})"
        style="padding:5px 10px; border:1px solid; border-radius:5px; cursor:pointer; font-weight:600; ${activeStyle}">
        ${p}
      </button>
    `;
  }

  pager.innerHTML = `
    <div>Showing <strong>${fromNum}–${toNum}</strong> of <strong>${totalItems}</strong> students (Page ${currentPage} of ${totalPages})</div>
    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
      <button type="button" onclick="window.goToStudentPage(${currentPage - 1})" ${currentPage <= 1 ? 'disabled' : ''}
        style="padding:5px 10px; border:1px solid #7dd3fc; border-radius:5px; background:#fff; color:#0369a1; cursor:pointer; font-weight:600;">
        Prev
      </button>
      ${pageButtons}
      <button type="button" onclick="window.goToStudentPage(${currentPage + 1})" ${currentPage >= totalPages ? 'disabled' : ''}
        style="padding:5px 10px; border:1px solid #7dd3fc; border-radius:5px; background:#fff; color:#0369a1; cursor:pointer; font-weight:600;">
        Next
      </button>
    </div>
  `;
}

function initDashboardPage() {
  if (!checkDashboardSession()) return;

  renderLoggedInTeacher();
  loadStudents();

  const addForm = document.getElementById('add-student-form');
  if (addForm) {
    addForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const token = getToken();
      if (!token) {
        window.logout();
        return;
      }

      const rawClass = document.getElementById('std-class')?.value || '';
      const parsedClass = parseInt(rawClass, 10);
      const studentData = {
        name: (document.getElementById('std-name')?.value || '').trim(),
        studentClass: Number.isNaN(parsedClass) ? null : parsedClass,
        section: (document.getElementById('std-section')?.value || '').trim(),
        parentMobile: (document.getElementById('std-mobile')?.value || '').trim()
      };

      try {
        const res = await fetch(`${BASE_URL}/api/students`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(studentData)
        });

        if (res.ok) {
          addForm.reset();
          await loadStudents();
        } else if (res.status === 401 || res.status === 403) {
          alert(`Unauthorized (${res.status}). Returning to login.`);
          window.logout();
        } else {
          const errorText = await res.text();
          alert(`Failed to add student (${res.status}): ${errorText}`);
        }
      } catch (err) {
        console.error('Add error:', err);
        alert('Cannot connect to backend server at http://localhost:8080');
      }
    });
  }

  const editForm = document.getElementById('edit-student-form');
  if (editForm) {
    editForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const token = getToken();
      if (!token) {
        window.logout();
        return;
      }

      const id = document.getElementById('edit-id')?.value;
      const rawClass = document.getElementById('edit-class')?.value || '';
      const parsedClass = parseInt(rawClass, 10);
      const updatedStudent = {
        name: (document.getElementById('edit-name')?.value || '').trim(),
        studentClass: Number.isNaN(parsedClass) ? null : parsedClass,
        section: (document.getElementById('edit-section')?.value || '').trim(),
        parentMobile: (document.getElementById('edit-mobile')?.value || '').trim()
      };

      try {
        const res = await fetch(`${BASE_URL}/api/students/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updatedStudent)
        });

        if (res.ok) {
          window.closeEditModal();
          await loadStudents();
        } else if (res.status === 401 || res.status === 403) {
          window.logout();
        } else {
          const errorText = await res.text();
          alert(`Failed to update student (${res.status}): ${errorText}`);
        }
      } catch (err) {
        console.error('Update error:', err);
      }
    });
  }
}

window.openEditModal = function (id) {
  const student = loadedStudents.find((s) => Number(s.id) === Number(id));
  if (!student) return;

  document.getElementById('edit-id').value = student.id;
  document.getElementById('edit-name').value = student.name || '';
  document.getElementById('edit-class').value = student.studentClass ?? '';
  document.getElementById('edit-section').value = student.section || '';
  document.getElementById('edit-mobile').value = student.parentMobile || '';

  const modal = document.getElementById('editModal');
  if (modal) modal.style.display = 'flex';
};

window.closeEditModal = function () {
  const modal = document.getElementById('editModal');
  if (modal) modal.style.display = 'none';

  const editForm = document.getElementById('edit-student-form');
  if (editForm) editForm.reset();
};

window.deleteStudent = async function (id) {
  if (!confirm('Are you sure you want to delete this student record?')) return;

  const token = getToken();
  if (!token) {
    window.logout();
    return;
  }

  try {
    const res = await fetch(`${BASE_URL}/api/students/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (res.ok) {
      await loadStudents();
    } else if (res.status === 401 || res.status === 403) {
      window.logout();
    } else {
      const errorText = await res.text();
      alert(`Failed to delete student (${res.status}): ${errorText}`);
    }
  } catch (err) {
    console.error('Delete error:', err);
  }
};

window.addEventListener('click', (event) => {
  const modal = document.getElementById('editModal');
  if (event.target === modal) {
    window.closeEditModal();
  }
});

// ==========================================
// 3. INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('auth-form')) {
    initLoginPage();
  } else if (document.getElementById('student-list')) {
    initDashboardPage();
  }
});