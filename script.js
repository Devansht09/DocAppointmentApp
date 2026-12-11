// Available time slots (24-hour "HH:MM" values)
const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

const form = document.getElementById("appointmentForm");
const nameInput = document.getElementById("patientName");
const doctorSelect = document.getElementById("doctor");
const dateInput = document.getElementById("appointmentDate");
const slotContainer = document.getElementById("timeSlots");
const confirmation = document.getElementById("confirmation");

// Format "14:30" -> "02:30 PM"
function formatTime(value) {
  const [h, m] = value.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

// Today's date as YYYY-MM-DD in local time
function todayISO() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().split("T")[0];
}

// Render time slot radio buttons, disabling past slots when the date is today
function renderSlots() {
  const isToday = dateInput.value === todayISO();
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  slotContainer.innerHTML = "";
  TIME_SLOTS.forEach((slot, i) => {
    const [h, m] = slot.split(":").map(Number);
    const isPast = isToday && h * 60 + m <= nowMinutes;

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "timeSlot";
    radio.id = `slot${i}`;
    radio.value = slot;
    radio.disabled = isPast;

    const label = document.createElement("label");
    label.htmlFor = radio.id;
    label.textContent = formatTime(slot);
    if (isPast) {
      label.style.opacity = "0.4";
      label.style.cursor = "not-allowed";
      label.title = "This time has already passed";
    }

    slotContainer.append(radio, label);
  });
}

function setError(id, input, message) {
  document.getElementById(id).textContent = message;
  if (input) input.classList.toggle("invalid", Boolean(message));
  return !message;
}

function validate() {
  const name = nameInput.value.trim();
  const slot = form.querySelector('input[name="timeSlot"]:checked');
  let ok = true;

  if (!name) {
    ok = setError("nameError", nameInput, "Please enter your name.") && ok;
  } else if (!/^[A-Za-z][A-Za-z .'-]{1,49}$/.test(name)) {
    ok = setError("nameError", nameInput, "Name should contain only letters (2-50 characters).") && ok;
  } else {
    setError("nameError", nameInput, "");
  }

  ok = setError("doctorError", doctorSelect, doctorSelect.value ? "" : "Please select a doctor.") && ok;

  if (!dateInput.value) {
    ok = setError("dateError", dateInput, "Please choose a date.") && ok;
  } else if (dateInput.value < todayISO()) {
    ok = setError("dateError", dateInput, "Date cannot be in the past.") && ok;
  } else if (new Date(dateInput.value + "T00:00").getDay() === 0) {
    ok = setError("dateError", dateInput, "The clinic is closed on Sundays.") && ok;
  } else {
    setError("dateError", dateInput, "");
  }

  ok = setError("slotError", null, slot ? "" : "Please select a time slot.") && ok;

  return ok;
}

function showConfirmation() {
  const [doctorName, specialty] = doctorSelect.value.split("|");
  const slot = form.querySelector('input[name="timeSlot"]:checked').value;
  const date = new Date(dateInput.value + "T00:00").toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
  const bookingId = "APT-" + Date.now().toString().slice(-6);

  document.getElementById("outId").textContent = bookingId;
  document.getElementById("outName").textContent = nameInput.value.trim();
  document.getElementById("outDoctor").textContent = doctorName;
  document.getElementById("outSpecialty").textContent = specialty;
  document.getElementById("outDate").textContent = date;
  document.getElementById("outSlot").textContent = formatTime(slot);

  form.classList.add("hidden");
  confirmation.classList.remove("hidden");
}

function clearErrors() {
  ["nameError", "doctorError", "dateError", "slotError"].forEach((id) => {
    document.getElementById(id).textContent = "";
  });
  form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
}

// --- Event listeners ---
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (validate()) showConfirmation();
});

form.addEventListener("reset", () => {
  clearErrors();
  // Re-render after the browser finishes resetting the fields
  setTimeout(renderSlots, 0);
});

dateInput.addEventListener("change", renderSlots);

document.getElementById("newBooking").addEventListener("click", () => {
  form.reset();
  confirmation.classList.add("hidden");
  form.classList.remove("hidden");
  nameInput.focus();
});

// --- Init ---
dateInput.min = todayISO();
renderSlots();
