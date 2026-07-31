/* =========================================================
   SHUBH DEVELOPERS — site config
   ---------------------------------------------------------
   ⚠️ EDIT THESE TWO LINES WITH YOUR REAL DETAILS ⚠️
   Phone must be in international format, digits only,
   no +, no spaces, no leading 0. Example for India:
   country code 91 + 10-digit number.
   ========================================================= */
const CONFIG = {
  whatsappNumber: "919767235627",        // <-- replace with your WhatsApp number
  email: "sales@shubhdevelopers.com",    // <-- replace with your email
  companyName: "Shubh Developers",
  defaultEnquiry: "Hi Shubh Developers, I'm interested in your commercial/residential projects. Please share more details."
};

document.addEventListener("DOMContentLoaded", () => {
  initHeaderLinks();
  initMobileNav();
  initBlueprintGrid();
  initForm();
  document.getElementById("year").textContent = new Date().getFullYear();
});

/* ---------------------------------------------------------
   Wire up every static WhatsApp link on the page
--------------------------------------------------------- */
function initHeaderLinks(){
  const waLinks = ["navWhatsapp", "heroWhatsapp", "locationWhatsapp", "floatWhatsapp"];
  waLinks.forEach(id => {
    const el = document.getElementById(id);
    if(!el) return;
    el.href = buildWhatsappLink(CONFIG.defaultEnquiry);
  });

  const phoneDisplay = formatPhoneDisplay(CONFIG.whatsappNumber);
  const phoneEls = document.querySelectorAll("#contactPhoneText, #footerPhone");
  phoneEls.forEach(el => el.textContent = phoneDisplay);

  const emailEls = document.querySelectorAll("#contactEmailText, #footerEmail");
  emailEls.forEach(el => el.textContent = CONFIG.email);
}

function formatPhoneDisplay(num){
  // 919000000000 -> +91 90000 00000
  const cc = num.slice(0,2);
  const rest = num.slice(2);
  return `+${cc} ${rest.slice(0,5)} ${rest.slice(5)}`;
}

function buildWhatsappLink(text){
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

/* ---------------------------------------------------------
   Mobile nav toggle
--------------------------------------------------------- */
function initMobileNav(){
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("mainNav");
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
  nav.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------------------------------------------------------
   Decorative blueprint grid dots inside the hero SVG
--------------------------------------------------------- */
function initBlueprintGrid(){
  const g = document.querySelector(".bp-grid");
  if(!g) return;
  const ns = "http://www.w3.org/2000/svg";
  for(let x = 20; x <= 340; x += 20){
    for(let y = 20; y <= 460; y += 20){
      const dot = document.createElementNS(ns, "circle");
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", y);
      dot.setAttribute("r", 0.7);
      dot.setAttribute("fill", "currentColor");
      dot.setAttribute("opacity", "0.18");
      g.appendChild(dot);
    }
  }
}

/* ---------------------------------------------------------
   Enquiry form — validate, then send via WhatsApp or Email
--------------------------------------------------------- */
function initForm(){
  const form = document.getElementById("enquiryForm");
  const note = document.getElementById("formNote");
  if(!form) return;

  let sendMethod = "whatsapp";
  form.querySelectorAll("button[data-send]").forEach(btn => {
    btn.addEventListener("click", () => { sendMethod = btn.dataset.send; });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors(form);

    const data = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      interest: form.interest.value,
      message: form.message.value.trim(),
      consent: form.querySelector("#fConsent").checked
    };

    const errors = validate(data);
    if(Object.keys(errors).length){
      showErrors(errors);
      note.textContent = "Please check the highlighted fields.";
      note.style.color = "#c0392b";
      return;
    }

    const messageText =
`New enquiry from the Shubh Developers website

Name: ${data.name}
Phone: ${data.phone}
Email: ${data.email}
Interested in: ${data.interest}
Requirement: ${data.message || "-"}`;

    if(sendMethod === "email"){
      const subject = encodeURIComponent(`New enquiry from ${data.name} — ${data.interest}`);
      const body = encodeURIComponent(messageText);
      window.location.href = `mailto:${CONFIG.email}?subject=${subject}&body=${body}`;
      note.textContent = "Opening your email app...";
    } else {
      window.open(buildWhatsappLink(messageText), "_blank", "noopener");
      note.textContent = "Opening WhatsApp...";
    }
    note.style.color = "var(--emerald)";
  });
}

function validate(data){
  const errors = {};
  if(!data.name || data.name.length < 2){
    errors.fName = "Please enter your full name.";
  }
  const phoneDigits = data.phone.replace(/\D/g, "");
  if(phoneDigits.length < 10){
    errors.fPhone = "Enter a valid mobile number (min 10 digits).";
  }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){
    errors.fEmail = "Enter a valid email address.";
  }
  if(!data.consent){
    errors.fConsent = "Please accept to be contacted.";
  }
  return errors;
}

function showErrors(errors){
  Object.entries(errors).forEach(([fieldId, msg]) => {
    const input = document.getElementById(fieldId);
    const errEl = document.querySelector(`[data-error-for="${fieldId}"]`);
    if(input) input.classList.add("invalid");
    if(errEl) errEl.textContent = msg;
  });
}

function clearErrors(form){
  form.querySelectorAll(".invalid").forEach(el => el.classList.remove("invalid"));
  form.querySelectorAll(".error").forEach(el => el.textContent = "");
}
