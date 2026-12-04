
export const MEXICO_CITY_OFFSET_MINUTES = -360;

export const MAX_CONSULTATION_PRICE = 100000;

export const APPOINTMENT_DURATIONS = [15, 30, 45, 60, 90];
export const isValidAppointmentDuration = (value) =>
  APPOINTMENT_DURATIONS.includes(Number(value));

export const TIMEZONE_OFFSET_MIN_MINUTES = -720;
export const TIMEZONE_OFFSET_MAX_MINUTES = 840;
export const isValidTimezoneOffset = (value) =>
  Number.isInteger(Number(value)) &&
  Number(value) >= TIMEZONE_OFFSET_MIN_MINUTES &&
  Number(value) <= TIMEZONE_OFFSET_MAX_MINUTES;

export const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
export const timeToMinutes = (value) => {
  const match = TIME_PATTERN.exec(value);
  return match ? Number(match[1]) * 60 + Number(match[2]) : -1;
};

export const PHONE_PATTERN = /^\d{10}$/;
export const isValidPhone = (value) => PHONE_PATTERN.test(value);

export const PERSON_NAME_PATTERN = /^[\p{L}\p{M}.' -]+$/u;
export const isValidPersonName = (value) => PERSON_NAME_PATTERN.test(value);

export const MAX_FAVORITE_DOCTORS = 100;
export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;

export const JSON_BODY_LIMIT = "32kb";

export const dateKeyAtOffset = (value, offsetMinutes) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() + offsetMinutes * 60_000)
    .toISOString()
    .slice(0, 10);
};

export const normalizeText = (value = "") =>
  value
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export const matchesDoctorQuery = (doctor, search = "") => {
  const words = normalizeText(search).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = normalizeText(
    `${doctor.nombre || ""} ${doctor.especialidad || ""} ${doctor.ubicacion || ""}`,
  ).split(/\s+/);
  return words.every((word) => haystack.some((item) => item.startsWith(word)));
};
