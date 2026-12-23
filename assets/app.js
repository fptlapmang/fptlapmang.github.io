
/*
  FPT REGISTRATION
  Google Apps Script + Google Sheets
*/

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwWMQfLOn27AbgCZG-rpK9kDigMxnL3XWsCDumnXovFN7GjWBGanJEJWYhcXHRFouwBhQ/exec";

const modal = document.getElementById('registerModal');
const form = document.getElementById('registrationForm');
const statusBox = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');
const submissionFrame = document.getElementById('submissionFrame');

const yearNode = document.getElementById('year');
if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

const params = new URLSearchParams(window.location.search);
const source =
  params.get('utm_source') ||
  params.get('ref') ||
  'website-truc-tiep';

document.getElementById('sourceInput').value = source;

let pendingSubmission = false;
let submissionTimer = null;
let closeTimer = null;

// ==============================
// OPEN FORM
// ==============================

function openForm(packageName) {
  clearTimeout(closeTimer);

  document.getElementById('selectedPackage').textContent = packageName;
  document.getElementById('packageInput').value = packageName;

  statusBox.textContent = '';
  statusBox.className = 'form-status';

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');

  document.body.style.overflow = 'hidden';

  setTimeout(() => {
    document.getElementById('fullName').focus();
  }, 80);
}

// ==============================
// CLOSE FORM
// ==============================

function closeForm() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// ==============================
// SUCCESS
// ==============================

function submissionSuccess() {
  if (!pendingSubmission) return;

  pendingSubmission = false;
  clearTimeout(submissionTimer);

  submitBtn.disabled = false;
  submitBtn.innerHTML = 'Gửi đăng ký <span>→</span>';

  statusBox.textContent =
    'Yêu cầu của bạn đã được gửi thành công. Cảm ơn bạn!';

  statusBox.className = 'form-status success';

  form.reset();

  document.getElementById('sourceInput').value = source;

  closeTimer = setTimeout(() => {
    closeForm();
  }, 1500);
}

// ==============================
// RECEIVE IFRAME RESPONSE
// ==============================

submissionFrame.addEventListener('load', () => {
  if (!pendingSubmission) return;

  submissionSuccess();
});

// ==============================
// FORM EVENTS
// ==============================

document.querySelectorAll('.choose-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    openForm(btn.dataset.package);
  });
});

document.getElementById('closeModal').addEventListener('click', closeForm);

modal.addEventListener('click', e => {
  if (e.target.dataset.close === 'true') {
    closeForm();
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('open')) {
    closeForm();
  }
});

// ==============================
// SUBMIT FORM
// ==============================

form.addEventListener('submit', e => {
  e.preventDefault();

  if (pendingSubmission) return;

  statusBox.textContent = '';
  statusBox.className = 'form-status';

  if (!form.reportValidity()) return;

  if (
    !APPS_SCRIPT_URL.startsWith('https://script.google.com/macros/s/') ||
    !APPS_SCRIPT_URL.endsWith('/exec')
  ) {
    statusBox.textContent =
      'Website chưa được cấu hình địa chỉ tiếp nhận đăng ký.';

    statusBox.className = 'form-status error';
    return;
  }

  // Validate phone
  const phone = form.elements.phone.value.replace(/[\s().-]/g, '');

  if (!/^(0\d{9,10}|\+84\d{8,9})$/.test(phone)) {
    statusBox.textContent = 'Vui lòng kiểm tra lại số điện thoại.';
    statusBox.className = 'form-status error';

    form.elements.phone.focus();
    return;
  }

  form.elements.phone.value = phone;

  // Disable button
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'Đang gửi yêu cầu…';

  // Submit to Google Apps Script
  form.action = APPS_SCRIPT_URL;
  form.method = 'POST';
  form.target = 'submissionFrame';

  pendingSubmission = true;

  // Timeout fallback
  submissionTimer = setTimeout(() => {
    if (!pendingSubmission) return;

    pendingSubmission = false;

    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Gửi đăng ký <span>→</span>';

    statusBox.textContent =
      'Chưa xác nhận được kết quả gửi. Vui lòng kiểm tra lại.';

    statusBox.className = 'form-status error';

  }, 15000);

  form.submit();
});
