/*
  IMPORTANT:
  1. Deploy the companion Google Apps Script as a Web App.
  2. Paste its /exec URL into APPS_SCRIPT_URL below.
  3. The browser posts form-encoded data to a hidden iframe because Apps Script
     ContentService responses do not provide a dependable cross-origin fetch response.
*/
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwXMFMDxZ551puyBKSNQF3m6DgURUAo-9BErqDA2ovOeIlmhJDeD8eOp1ZmYq_flOskBw/exec";

const modal = document.getElementById('registerModal');
const form = document.getElementById('registrationForm');
const statusBox = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');
const submissionFrame = document.getElementById('submissionFrame');

const yearNode = document.getElementById('year');
if (yearNode) yearNode.textContent = new Date().getFullYear();

const params = new URLSearchParams(window.location.search);
const source = params.get('utm_source') || params.get('ref') || 'website-truc-tiep';
document.getElementById('sourceInput').value = source;

let pendingSubmission = false;
let submissionTimer = null;

function openForm(packageName) {
  document.getElementById('selectedPackage').textContent = packageName;
  document.getElementById('packageInput').value = packageName;
  statusBox.textContent = '';
  statusBox.className = 'form-status';
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.getElementById('fullName').focus(), 80);
}
function closeForm() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
document.querySelectorAll('.choose-btn').forEach(btn => btn.addEventListener('click', () => openForm(btn.dataset.package)));
document.getElementById('closeModal').addEventListener('click', closeForm);
modal.addEventListener('click', e => { if (e.target.dataset.close === 'true') closeForm(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeForm(); });

submissionFrame.addEventListener('load', () => {
  if (!pendingSubmission) return;
  pendingSubmission = false;
  clearTimeout(submissionTimer);
  statusBox.textContent = 'Yêu cầu đã được gửi. Cảm ơn bạn! Thông tin sẽ được ghi nhận để liên hệ tư vấn.';
  statusBox.className = 'form-status success';
  form.reset();
  document.getElementById('sourceInput').value = source;
  submitBtn.disabled = false;
  submitBtn.innerHTML = 'Gửi đăng ký <span>→</span>';
});

form.addEventListener('submit', e => {
  e.preventDefault();
  statusBox.textContent = '';
  statusBox.className = 'form-status';
  if (!form.reportValidity()) return;

  if (!APPS_SCRIPT_URL.startsWith('https://script.google.com/macros/s/') || !APPS_SCRIPT_URL.endsWith('/exec')) {
    statusBox.textContent = 'Website chưa được cấu hình địa chỉ tiếp nhận đăng ký. Vui lòng thử lại sau.';
    statusBox.classList.add('error');
    return;
  }

  const phone = form.elements.phone.value.replace(/[\s().-]/g, '');
  if (!/^(0|\+84)[0-9]{8,10}$/.test(phone)) {
    statusBox.textContent = 'Vui lòng kiểm tra lại số điện thoại.';
    statusBox.classList.add('error');
    form.elements.phone.focus();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = 'Đang gửi yêu cầu…';

  // Apps Script web apps accept standard form-encoded POST requests.
  form.action = APPS_SCRIPT_URL;
  form.method = 'POST';
  form.target = 'submissionFrame';
  pendingSubmission = true;

  // A timeout avoids leaving the button disabled if the browser blocks the iframe.
  submissionTimer = setTimeout(() => {
    if (!pendingSubmission) return;
    pendingSubmission = false;
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Gửi đăng ký <span>→</span>';
    statusBox.textContent = 'Chưa xác nhận được kết quả gửi. Vui lòng thử lại hoặc liên hệ trực tiếp.';
    statusBox.className = 'form-status error';
  }, 15000);

  form.submit();
});
