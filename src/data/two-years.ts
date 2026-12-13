import type { CopyLog, CopyRecord } from "../support/lottie-copy";

/**
 * Two years of made-up history, the way a regular user would log it: cycles of 25-32 days with one late
 * cycle of 39 days, periods of 4-6 days, and most days logged with a few options, water, weight,
 * temperature (higher after ovulation), levels and the odd note. The same seed always gives the same data.
 */

export interface SampleHistory {
  records: CopyRecord[];
  logs: CopyLog[];
}

const DAYS = 730;

const NOTES: Array<[string, string]> = [
  ["Mucho trabajo", "Semana pesada en la oficina, dormí poco."],
  ["Gimnasio", "Volví a entrenar después de dos semanas."],
  ["Viaje", "Fin de semana fuera de casa, comí distinto."],
  ["Médico", "Control anual, todo bien."],
  ["Cumpleaños", "Cena con amigos."],
  ["Dolor fuerte", "Tomé un ibuprofeno a la tarde."],
  ["Buen día", "Me sentí con mucha energía todo el día."],
];

/** Mulberry32: small, fast and deterministic. */
function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function twoYearsOfHistory(todayEpochDay: number, seed = 20261213): SampleHistory {
  const next = random(seed);
  const between = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const chance = (probability: number) => next() < probability;
  const someOf = (options: string[], max: number) =>
    options.filter(() => chance(max / options.length)).slice(0, max).join(",");

  const firstDay = todayEpochDay - DAYS;
  const lateCycle = between(8, 16);
  const starts: number[] = [];
  for (let day = firstDay; day <= todayEpochDay; ) {
    starts.push(day);
    day += starts.length === lateCycle ? 39 : between(25, 32);
  }

  const records: CopyRecord[] = starts.map((start, index) => {
    const end = start + between(3, 5);
    return {
      id: BigInt(index + 1),
      startEpochDay: BigInt(start),
      // A period that has not ended yet is still open, as the app leaves it.
      endEpochDay: end >= todayEpochDay ? null : BigInt(end),
    };
  });

  const logs: CopyLog[] = [];
  const baseWeight = 580;
  for (let day = firstDay; day <= todayEpochDay; day++) {
    const cycleIndex = starts.filter((start) => start <= day).length - 1;
    const cycleStart = starts[cycleIndex];
    const cycleLength = (starts[cycleIndex + 1] ?? cycleStart + 28) - cycleStart;
    const cycleDay = day - cycleStart + 1;
    const record = records[cycleIndex];
    const periodEnd = record.endEpochDay === null ? todayEpochDay : Number(record.endEpochDay);
    const onPeriod = day <= periodEnd;
    const ovulationDay = cycleLength - 14;
    const fertile = cycleDay >= ovulationDay - 3 && cycleDay <= ovulationDay + 1;
    const luteal = cycleDay > ovulationDay;
    const premenstrual = cycleLength - cycleDay < 4;

    // Days off: fewer logs on regular days than during the period.
    if (!onPeriod && !chance(0.7)) continue;

    const symptoms = onPeriod
      ? someOf(["Cramps", "BackPain", "Fatigue", "AbdominalPain", "Headache"], 3)
      : premenstrual
        ? someOf(["TenderBreasts", "Acne", "Cravings", "Fatigue", "Insomnia"], 2)
        : chance(0.6)
          ? "AllGood"
          : someOf(["Headache", "Fatigue", "Insomnia"], 1);
    const moods = premenstrual
      ? someOf(["Irritated", "MoodSwings", "Sad", "Anxious", "LowEnergy"], 2)
      : someOf(["Calm", "Happy", "Energetic", "Active"], 2);
    const discharge = onPeriod
      ? ""
      : fertile
        ? "EggWhite"
        : chance(0.5)
          ? (["Creamy", "Sticky", "Watery"] as const)[between(0, 2)]
          : "None";
    const flow = onPeriod ? (cycleDay <= 2 ? "Heavy" : cycleDay <= 4 ? "Medium" : "Light") : null;
    const hadSex = !onPeriod && chance(fertile ? 0.25 : 0.12);
    const [noteTitle, note] = chance(0.06) ? NOTES[between(0, NOTES.length - 1)] : [null, ""];
    const level = () => (premenstrual || onPeriod ? between(1, 3) : between(3, 5));

    logs.push({
      epochDay: BigInt(day),
      menstrualFlow: flow,
      clots: flow === "Heavy" && chance(0.3),
      moods,
      symptoms,
      discharge,
      digestion: premenstrual || onPeriod ? someOf(["Bloating", "Nausea", "Constipation", "Diarrhea"], 1) : "",
      sex: hadSex ? (chance(0.8) ? "Protected" : "Unprotected") : "",
      sexDrive: chance(0.3) ? (fertile ? "High" : premenstrual ? "Low" : "Neutral") : null,
      note,
      pregnancyTest: null,
      ovulationTest: fertile && chance(0.5) ? (cycleDay >= ovulationDay - 1 ? "Positive" : "Negative") : null,
      waterMl: chance(0.8) ? between(6, 10) * 250 : 0,
      weightTenthsKg: chance(0.25) ? baseWeight + between(-10, 10) + (premenstrual ? 6 : 0) : null,
      temperatureHundredthsC: chance(0.6) ? (luteal ? between(3660, 3690) : between(3620, 3650)) : null,
      moodLevel: chance(0.7) ? level() : null,
      energyLevel: chance(0.7) ? level() : null,
      noteTitle,
      contraception: false,
    });
  }
  return { records, logs };
}
