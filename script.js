// ===== ALL PAGES: mobile menu =====
const menuButton = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");

// Opens the menu if it is closed, closes it if it is open
function toggleMobileMenu() {
  const isOpen = mainNav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", isOpen); // tells screen readers
}

menuButton.addEventListener("click", toggleMobileMenu);

// ===== PRODUCTS PAGE: calculator =====
const MAX_QUANTITY = 50;
const quantityInputs = document.querySelectorAll(".quantity");
const calculateButton = document.querySelector("#calculate-button");
const resetButton = document.querySelector("#reset-button");
const summaryList = document.querySelector("#summary-list");
const messageText = document.querySelector("#message");
const totalText = document.querySelector("#total");

// Adds an English line and an Arabic line inside an element
function showBoth(element, english, arabic) {
  for (const [text, language] of [[english, "en"], [arabic, "ar"]]) {
    const line = document.createElement("span");
    line.className = "line";
    line.lang = language;
    line.dir = language === "ar" ? "rtl" : "ltr";
    line.textContent = text;
    element.appendChild(line);
  }
}

// Empties the basket, the message, the total and the red borders
function clearResults() {
  summaryList.textContent = "";
  messageText.textContent = "";
  totalText.textContent = "0.000 TND";
  for (const input of quantityInputs) {
    input.classList.remove("invalid");
  }
}

function calculateTotal() {
  let total = 0;
  clearResults();

  for (const input of quantityInputs) {
    const quantity = Number(input.value); // an empty box counts as 0

    // Refuse letters, decimals, negative numbers and very large numbers
    if (input.validity.badInput || !Number.isInteger(quantity) || quantity < 0 || quantity > MAX_QUANTITY) {
      clearResults();
      input.classList.add("invalid");
      showBoth(messageText,
        "Enter a whole number from 0 to " + MAX_QUANTITY + " for " + input.dataset.name + ".",
        "أدخل عددًا صحيحًا من 0 إلى " + MAX_QUANTITY + " للمنتج: " + input.dataset.arabic);
      input.focus();
      return;
    }

    if (quantity > 0) {
      const lineTotal = quantity * Number(input.dataset.price);
      total = total + lineTotal;

      const item = document.createElement("li");
      showBoth(item,
        quantity + " × " + input.dataset.name + ": " + lineTotal.toFixed(3) + " TND",
        input.dataset.arabic);
      summaryList.appendChild(item);
    }
  }

  if (total === 0) {
    showBoth(messageText, "Choose at least one product first.", "اختر منتجًا واحدًا على الأقل.");
  }
  totalText.textContent = total.toFixed(3) + " TND";
}

function resetCalculator() {
  for (const input of quantityInputs) {
    input.value = "0";
  }
  clearResults();
}

// Only the products page has these buttons
if (calculateButton) {
  calculateButton.addEventListener("click", calculateTotal);
  // A changed quantity makes the old total wrong, so clear it
  for (const input of quantityInputs) {
    input.addEventListener("input", clearResults);
  }
  resetButton.addEventListener("click", resetCalculator);
}

// ===== CONTACT PAGE: form validation =====
const MIN_MESSAGE_LENGTH = 10;

// Returns what the visitor typed, without spaces at both ends
function getFieldValue(fieldId) {
  return document.getElementById(fieldId).value.trim();
}

// Writes the English and Arabic messages under a field. Empty text means "no error"
function showFieldError(fieldId, english, arabic) {
  document.getElementById(fieldId + "-error-en").textContent = english;
  document.getElementById(fieldId + "-error-ar").textContent = arabic;
  document.getElementById(fieldId).setAttribute("aria-invalid", english !== "");
}

// Shows the success message in both languages
function showStatus(english, arabic) {
  document.getElementById("status-en").textContent = english;
  document.getElementById("status-ar").textContent = arabic;
}

function validateName() {
  if (getFieldValue("name") === "") {
    showFieldError("name", "Please enter your full name.", "يرجى إدخال الاسم الكامل.");
    return false;
  }
  showFieldError("name", "", "");
  return true;
}

function validateEmail() {
  const email = getFieldValue("email");
  // text, then @, then text, then a dot, then text (no spaces)
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (email === "") {
    showFieldError("email", "Please enter your email address.", "يرجى إدخال البريد الإلكتروني.");
    return false;
  }
  if (!emailPattern.test(email)) {
    showFieldError("email", "Use a format like name@example.com.", "صيغة البريد الإلكتروني غير صحيحة.");
    return false;
  }
  showFieldError("email", "", "");
  return true;
}

// Optional field: empty is fine, otherwise it must look like a phone number
function validatePhone() {
  const phone = getFieldValue("phone");
  // an optional +, then 8 to 15 digits or spaces
  const phonePattern = /^\+?[0-9 ]{8,15}$/;

  if (phone !== "" && !phonePattern.test(phone)) {
    showFieldError("phone", "Use 8 to 15 digits, for example +216 71 000 000.",
      "استعمل من 8 إلى 15 رقمًا، مثل 000 000 71 216+.");
    return false;
  }
  showFieldError("phone", "", "");
  return true;
}

function validateSubject() {
  if (getFieldValue("subject") === "") {
    showFieldError("subject", "Please enter a subject.", "يرجى إدخال الموضوع.");
    return false;
  }
  showFieldError("subject", "", "");
  return true;
}

function validateMessage() {
  const message = getFieldValue("message");

  if (message === "") {
    showFieldError("message", "Please write your message.", "يرجى كتابة رسالتك.");
    return false;
  }
  if (message.length < MIN_MESSAGE_LENGTH) {
    showFieldError("message", "Write at least " + MIN_MESSAGE_LENGTH + " characters.",
      "الحد الأدنى لعدد الأحرف هو " + MIN_MESSAGE_LENGTH + ".");
    return false;
  }
  showFieldError("message", "", "");
  return true;
}

function validateForm() {
  // Run every check first, so that all errors appear together
  const nameIsValid = validateName();
  const emailIsValid = validateEmail();
  const phoneIsValid = validatePhone();
  const subjectIsValid = validateSubject();
  const messageIsValid = validateMessage();
  return nameIsValid && emailIsValid && phoneIsValid && subjectIsValid && messageIsValid;
}

function handleContactSubmit(event) {
  // No server exists, so always stop the page from reloading
  event.preventDefault();
  showStatus("", "");

  if (validateForm()) {
    showStatus("Thank you! Your message passed all checks. This is a demo: nothing was sent.",
      "شكرًا! اجتازت رسالتك جميع عمليات التحقق. هذا عرض تجريبي ولم يتم إرسال أي شيء.");
    event.target.reset();
  }
}

const shopForm = document.getElementById("shop-form");
// Only contact.html has this form, so other pages get no error
if (shopForm) {
  shopForm.addEventListener("submit", handleContactSubmit);
}
