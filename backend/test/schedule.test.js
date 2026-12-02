import {
  appointmentDayBounds,
  appointmentDayKey,
} from "../src/services/bookingService.js";
import assert from "node:assert/strict";
import { test } from "vitest";
import mongoose from "mongoose";
import {
  buildUpcomingSlots,
  isCalendarDate,
  slotMatchesSchedule,
  validateSchedule,
} from "../src/services/scheduleService.js";

test("rejects impossible calendar dates", () => {
  assert.equal(isCalendarDate("2026-02-28"), true);
  assert.equal(isCalendarDate("2026-02-29"), false);
  assert.equal(isCalendarDate("2026-13-01"), false);
  assert.equal(
    validateSchedule({
      duration: 45,
      timezoneOffset: -360,
      rules: [{ day: 1, start: "09:00", end: "14:00" }],
      blockedDates: ["2026-02-31"],
    }).blockedDates.length,
    0,
  );
});
import { patientCancellationAllowed } from "../src/controllers/appointmentsController.js";

test("validates weekly schedules and rejects overlapping periods", () => {
  assert.deepEqual(
    validateSchedule({
      duration: 45,
      timezoneOffset: -360,
      rules: [{ day: 1, start: "09:00", end: "14:00" }],
      blockedDates: ["2026-08-17"],
    }),
    {
      duration: 45,
      timezoneOffset: -360,
      rules: [{ day: 1, start: "09:00", end: "14:00" }],
      blockedDates: ["2026-08-17"],
    },
  );
  assert.equal(
    validateSchedule({
      duration: 45,
      timezoneOffset: -360,
      rules: [
        { day: 1, start: "09:00", end: "12:00" },
        { day: 1, start: "11:00", end: "13:00" },
      ],
    }),
    null,
  );
  assert.deepEqual(
    validateSchedule({
      duration: 45,
      timezoneOffset: -360,
      rules: [
        { day: 1, start: "09:00", end: "18:00" },
        { day: 2, start: "09:00", end: "18:00" },
        { day: 3, start: "09:00", end: "18:00" },
        { day: 4, start: "09:00", end: "18:00" },
        { day: 5, start: "09:00", end: "14:00" },
      ],
    }),
    {
      duration: 45,
      timezoneOffset: -360,
      rules: [
        { day: 1, start: "09:00", end: "18:00" },
        { day: 2, start: "09:00", end: "18:00" },
        { day: 3, start: "09:00", end: "18:00" },
        { day: 4, start: "09:00", end: "18:00" },
        { day: 5, start: "09:00", end: "14:00" },
      ],
      blockedDates: [],
    },
  );
  // Horarios distintos en días distintos sí se aceptan.
  assert.notEqual(
    validateSchedule({
      duration: 45,
      timezoneOffset: -360,
      rules: [
        { day: 1, start: "09:00", end: "12:00" },
        { day: 2, start: "10:00", end: "13:00" },
      ],
    }),
    null,
  );
});

test("generates fixed-duration slots and respects blocked dates", () => {
  const doctor = {
    _id: new mongoose.Types.ObjectId(),
    appointmentDuration: 45,
    timezoneOffset: -360,
    weeklySchedule: [{ day: 1, start: "09:00", end: "11:00" }],
    blockedDates: ["2026-08-24"],
  };
  const slots = buildUpcomingSlots(
    doctor,
    new Date("2026-08-16T12:00:00.000Z"),
    10,
  );
  assert.equal(slots.length, 2);
  assert.equal(slots[0].startsAt.toISOString(), "2026-08-17T15:00:00.000Z");
  assert.equal(slots[0].endsAt.toISOString(), "2026-08-17T15:45:00.000Z");
  assert.equal(slotMatchesSchedule(doctor, slots[0].startsAt), true);
  assert.equal(
    slotMatchesSchedule(
      { ...doctor, blockedDates: ["2026-08-17"] },
      slots[0].startsAt,
    ),
    false,
  );
});

test("patient cancellations close 24 hours before the appointment", () => {
  const now = new Date("2026-08-16T12:00:00.000Z");
  assert.equal(
    patientCancellationAllowed("2026-08-17T12:00:00.000Z", now),
    true,
  );
  assert.equal(
    patientCancellationAllowed("2026-08-17T11:59:59.999Z", now),
    false,
  );
});

test("groups appointments by the doctor's local calendar day", () => {
  const startsAt = "2026-08-18T04:30:00.000Z";
  assert.equal(appointmentDayKey(startsAt, -360), "2026-08-17");
  const bounds = appointmentDayBounds("2026-08-17", -360);
  assert.equal(bounds.startsAt.toISOString(), "2026-08-17T06:00:00.000Z");
  assert.equal(bounds.endsAt.toISOString(), "2026-08-18T06:00:00.000Z");
});

test("generates twelve 45-minute slots from 09:00 to 17:15 on a 9-18 day", () => {
  const doctor = {
    _id: new mongoose.Types.ObjectId(),
    appointmentDuration: 45,
    timezoneOffset: -360,
    weeklySchedule: [{ day: 1, start: "09:00", end: "18:00" }],
    blockedDates: [],
  };
  // 2026-11-30 es lunes: 12 huecos de 45 minutos, el último empieza 17:15
  // y termina 18:00. Doce huecos cada 30 minutos desde las 09:00 terminarían
  // 14:30, no 16:30: el paso es la duración de la cita, no media hora.
  const slots = buildUpcomingSlots(
    doctor,
    new Date("2026-11-29T12:00:00.000Z"),
    10,
  );
  const day = slots.filter((slot) =>
    slot.startsAt.toISOString().startsWith("2026-11-30"),
  );
  assert.equal(day.length, 12);
  assert.equal(day[0].startsAt.toISOString(), "2026-11-30T15:00:00.000Z");
  assert.equal(day.at(-1).startsAt.toISOString(), "2026-11-30T23:15:00.000Z");
  assert.equal(day.at(-1).endsAt.toISOString(), "2026-12-01T00:00:00.000Z");
});

test("covers at least three calendar months so the agenda can move between them", () => {
  const doctor = {
    _id: new mongoose.Types.ObjectId(),
    appointmentDuration: 45,
    timezoneOffset: -360,
    weeklySchedule: [{ day: 1, start: "09:00", end: "18:00" }],
    blockedDates: [],
  };
  const slots = buildUpcomingSlots(
    doctor,
    new Date("2026-12-02T06:00:00.000Z"),
  );
  const months = new Set(
    slots.map((slot) => slot.startsAt.toISOString().slice(0, 7)),
  );
  assert.equal(months.size >= 3, true);
});
