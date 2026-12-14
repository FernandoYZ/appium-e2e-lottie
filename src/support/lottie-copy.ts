import { createCipheriv, createDecipheriv, pbkdf2Sync, randomBytes } from "node:crypto";

/**
 * Reads and writes Lottie's `.lottie` copy file, the same layout as the app's `BackupCodec`:
 * `"LOTTIE"` · format version (1 byte) · PBKDF2 iterations (int) · salt (16) · IV (12) · AES-256-GCM ciphertext + tag.
 * The header is the GCM associated data. The payload is Java `DataOutputStream` data: big-endian numbers,
 * booleans as one byte, strings as an int length plus UTF-8.
 */

export interface CopyRecord {
  id: bigint;
  startEpochDay: bigint;
  endEpochDay: bigint | null;
}

export interface CopyLog {
  epochDay: bigint;
  menstrualFlow: string | null;
  clots: boolean;
  /** Option sets are enum names joined by commas, "" when nothing is chosen. */
  moods: string;
  symptoms: string;
  discharge: string;
  digestion: string;
  sex: string;
  sexDrive: string | null;
  note: string;
  pregnancyTest: string | null;
  ovulationTest: string | null;
  waterMl: number;
  weightTenthsKg: number | null;
  temperatureHundredthsC: number | null;
  moodLevel: number | null;
  energyLevel: number | null;
  noteTitle: string | null;
  contraception: boolean;
}

/** A setting keeps its DataStore type, so a copy written back imports the same way. */
export type CopySetting =
  | { type: "boolean"; value: boolean }
  | { type: "int"; value: number }
  | { type: "long"; value: bigint }
  | { type: "float"; value: number }
  | { type: "double"; value: number }
  | { type: "string"; value: string }
  | { type: "stringSet"; value: string[] };

export interface CopyPayload {
  records: CopyRecord[];
  logs: CopyLog[];
  settings: Map<string, CopySetting>;
}

const MAGIC = Buffer.from("LOTTIE", "ascii");
const FORMAT_VERSION = 1;
const PAYLOAD_VERSION = 3;
const ITERATIONS = 600_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const HEADER_BYTES = MAGIC.length + 1 + 4 + SALT_BYTES + IV_BYTES;

const SETTING_TYPES = ["boolean", "int", "long", "float", "double", "string", "stringSet"] as const;

function key(password: string, salt: Buffer, iterations: number): Buffer {
  return pbkdf2Sync(Buffer.from(password, "utf8"), salt, iterations, 32, "sha256");
}

export function decodeCopy(file: Buffer, password: string): CopyPayload {
  if (!file.subarray(0, MAGIC.length).equals(MAGIC) || file[MAGIC.length] !== FORMAT_VERSION) {
    throw new Error("The file is not a Lottie copy");
  }
  const iterations = file.readInt32BE(MAGIC.length + 1);
  const salt = file.subarray(MAGIC.length + 5, MAGIC.length + 5 + SALT_BYTES);
  const iv = file.subarray(HEADER_BYTES - IV_BYTES, HEADER_BYTES);
  const decipher = createDecipheriv("aes-256-gcm", key(password, salt, iterations), iv);
  decipher.setAAD(file.subarray(0, HEADER_BYTES));
  decipher.setAuthTag(file.subarray(file.length - TAG_BYTES));
  const plain = Buffer.concat([decipher.update(file.subarray(HEADER_BYTES, file.length - TAG_BYTES)), decipher.final()]);
  return readPayload(new Reader(plain));
}

export function encodeCopy(payload: CopyPayload, password: string): Buffer {
  const salt = randomBytes(SALT_BYTES);
  const iv = randomBytes(IV_BYTES);
  const header = Buffer.alloc(HEADER_BYTES);
  MAGIC.copy(header);
  header[MAGIC.length] = FORMAT_VERSION;
  header.writeInt32BE(ITERATIONS, MAGIC.length + 1);
  salt.copy(header, MAGIC.length + 5);
  iv.copy(header, HEADER_BYTES - IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key(password, salt, ITERATIONS), iv);
  cipher.setAAD(header);
  const body = Buffer.concat([cipher.update(writePayload(payload)), cipher.final()]);
  return Buffer.concat([header, body, cipher.getAuthTag()]);
}

function readPayload(input: Reader): CopyPayload {
  const version = input.int();
  if (version < 1 || version > PAYLOAD_VERSION) throw new Error(`Unknown payload version ${version}`);
  const records = input.list(() => ({
    id: input.long(),
    startEpochDay: input.long(),
    endEpochDay: input.nullable(() => input.long()),
  }));
  const logs = input.list(() => ({
    epochDay: input.long(),
    menstrualFlow: input.nullable(() => input.string()),
    clots: input.boolean(),
    moods: input.string(),
    symptoms: input.string(),
    discharge: input.string(),
    digestion: input.string(),
    sex: input.string(),
    sexDrive: input.nullable(() => input.string()),
    note: input.string(),
    pregnancyTest: input.nullable(() => input.string()),
    ovulationTest: input.nullable(() => input.string()),
    waterMl: input.int(),
    weightTenthsKg: input.nullable(() => input.int()),
    temperatureHundredthsC: input.nullable(() => input.int()),
    moodLevel: input.nullable(() => input.int()),
    energyLevel: input.nullable(() => input.int()),
    noteTitle: version >= 2 ? input.nullable(() => input.string()) : null,
    contraception: version >= 3 ? input.boolean() : false,
  }));
  const settings = new Map<string, CopySetting>();
  for (const [name, setting] of input.list(() => [input.string(), readSetting(input)] as const)) {
    settings.set(name, setting);
  }
  if (!input.done()) throw new Error("The copy has bytes after its settings");
  return { records, logs, settings };
}

function readSetting(input: Reader): CopySetting {
  const type = SETTING_TYPES[input.byte() - 1];
  switch (type) {
    case "boolean":
      return { type, value: input.boolean() };
    case "int":
      return { type, value: input.int() };
    case "long":
      return { type, value: input.long() };
    case "float":
      return { type, value: input.float() };
    case "double":
      return { type, value: input.double() };
    case "string":
      return { type, value: input.string() };
    case "stringSet":
      return { type, value: input.list(() => input.string()) };
    default:
      throw new Error("Unknown setting type");
  }
}

function writePayload(payload: CopyPayload): Buffer {
  const out = new Writer();
  out.int(PAYLOAD_VERSION);
  out.int(payload.records.length);
  for (const record of payload.records) {
    out.long(record.id);
    out.long(record.startEpochDay);
    out.nullable(record.endEpochDay, (value) => out.long(value));
  }
  out.int(payload.logs.length);
  for (const log of payload.logs) {
    out.long(log.epochDay);
    out.nullable(log.menstrualFlow, (value) => out.string(value));
    out.boolean(log.clots);
    out.string(log.moods);
    out.string(log.symptoms);
    out.string(log.discharge);
    out.string(log.digestion);
    out.string(log.sex);
    out.nullable(log.sexDrive, (value) => out.string(value));
    out.string(log.note);
    out.nullable(log.pregnancyTest, (value) => out.string(value));
    out.nullable(log.ovulationTest, (value) => out.string(value));
    out.int(log.waterMl);
    out.nullable(log.weightTenthsKg, (value) => out.int(value));
    out.nullable(log.temperatureHundredthsC, (value) => out.int(value));
    out.nullable(log.moodLevel, (value) => out.int(value));
    out.nullable(log.energyLevel, (value) => out.int(value));
    out.nullable(log.noteTitle, (value) => out.string(value));
    out.boolean(log.contraception);
  }
  out.int(payload.settings.size);
  for (const [name, setting] of payload.settings) {
    out.string(name);
    out.byte(SETTING_TYPES.indexOf(setting.type) + 1);
    switch (setting.type) {
      case "boolean":
        out.boolean(setting.value);
        break;
      case "int":
        out.int(setting.value);
        break;
      case "long":
        out.long(setting.value);
        break;
      case "float":
        out.float(setting.value);
        break;
      case "double":
        out.double(setting.value);
        break;
      case "string":
        out.string(setting.value);
        break;
      case "stringSet":
        out.int(setting.value.length);
        for (const value of setting.value) out.string(value);
        break;
    }
  }
  return out.toBuffer();
}

class Reader {
  private offset = 0;
  private readonly bytes: Buffer;

  constructor(bytes: Buffer) {
    this.bytes = bytes;
  }

  byte(): number {
    return this.bytes.readInt8(this.advance(1));
  }

  boolean(): boolean {
    return this.byte() !== 0;
  }

  int(): number {
    return this.bytes.readInt32BE(this.advance(4));
  }

  long(): bigint {
    return this.bytes.readBigInt64BE(this.advance(8));
  }

  float(): number {
    return this.bytes.readFloatBE(this.advance(4));
  }

  double(): number {
    return this.bytes.readDoubleBE(this.advance(8));
  }

  string(): string {
    const size = this.int();
    const start = this.advance(size);
    return this.bytes.toString("utf8", start, start + size);
  }

  nullable<T>(read: () => T): T | null {
    return this.boolean() ? read() : null;
  }

  list<T>(read: () => T): T[] {
    return Array.from({ length: this.int() }, read);
  }

  done(): boolean {
    return this.offset === this.bytes.length;
  }

  private advance(size: number): number {
    if (size < 0 || this.offset + size > this.bytes.length) throw new Error("The copy ends too early");
    const start = this.offset;
    this.offset += size;
    return start;
  }
}

class Writer {
  private readonly chunks: Buffer[] = [];

  byte(value: number) {
    this.chunks.push(Buffer.from([value & 0xff]));
  }

  boolean(value: boolean) {
    this.byte(value ? 1 : 0);
  }

  int(value: number) {
    const chunk = Buffer.alloc(4);
    chunk.writeInt32BE(value);
    this.chunks.push(chunk);
  }

  long(value: bigint) {
    const chunk = Buffer.alloc(8);
    chunk.writeBigInt64BE(value);
    this.chunks.push(chunk);
  }

  float(value: number) {
    const chunk = Buffer.alloc(4);
    chunk.writeFloatBE(value);
    this.chunks.push(chunk);
  }

  double(value: number) {
    const chunk = Buffer.alloc(8);
    chunk.writeDoubleBE(value);
    this.chunks.push(chunk);
  }

  string(value: string) {
    const bytes = Buffer.from(value, "utf8");
    this.int(bytes.length);
    this.chunks.push(bytes);
  }

  nullable<T>(value: T | null, write: (value: T) => void) {
    this.boolean(value !== null);
    if (value !== null) write(value);
  }

  toBuffer(): Buffer {
    return Buffer.concat(this.chunks);
  }
}
