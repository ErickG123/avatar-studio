import { parseMotionRecording } from '../../engines/recording/motion-recording';
import type {
  MotionPoseFrame,
  MotionRecording,
} from '../../engines/recording/motion-recording.model';

const DATABASE_NAME = 'avatarforge-motion-recordings';
const DATABASE_VERSION = 1;
const RECORDINGS = 'recordings';
const CHUNKS = 'chunks';

export interface MotionRecordingSummary {
  id: string;
  rigId: string;
  createdAt: string;
  samplingIntervalMs: number;
  durationMs: number;
  frameCount: number;
  status: 'recording' | 'completed';
}

interface RecordingDocument extends MotionRecordingSummary {
  schemaVersion: 1;
  calibration: MotionRecording['calibration'];
}

interface StoredChunk {
  key: string;
  recordingId: string;
  index: number;
  frames: MotionPoseFrame[];
}

export class MotionRecordingStore {
  private database: Promise<IDBDatabase> | undefined;

  async list(): Promise<MotionRecordingSummary[]> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const request = db.transaction(RECORDINGS, 'readonly').objectStore(RECORDINGS).getAll();
      request.onsuccess = () =>
        resolve(
          (request.result as RecordingDocument[]).sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt),
          ),
        );
      request.onerror = () =>
        reject(request.error ?? new Error('Could not list local recordings.'));
    });
  }

  async create(recording: Omit<MotionRecording, 'frames'>): Promise<void> {
    const db = await this.open();
    const document: RecordingDocument = {
      ...recording,
      status: 'recording',
      durationMs: 0,
      frameCount: 0,
    };
    await requestResult(
      db.transaction(RECORDINGS, 'readwrite').objectStore(RECORDINGS).add(document),
    );
  }

  async appendChunk(
    recordingId: string,
    index: number,
    frames: readonly MotionPoseFrame[],
  ): Promise<void> {
    if (!frames.length || index < 0 || !Number.isInteger(index))
      throw new TypeError('Recording chunk is invalid.');
    const db = await this.open();
    const transaction = db.transaction([RECORDINGS, CHUNKS], 'readwrite');
    const documents = transaction.objectStore(RECORDINGS);
    const get = documents.get(recordingId);
    await requestResult(get);
    const document = get.result as RecordingDocument | undefined;
    if (!document) throw new Error('Recording session no longer exists.');
    const chunk: StoredChunk = {
      key: `${recordingId}:${index}`,
      recordingId,
      index,
      frames: [...frames],
    };
    transaction.objectStore(CHUNKS).put(chunk);
    document.frameCount += frames.length;
    document.durationMs = frames.at(-1)!.timeMs;
    documents.put(document);
    await transactionDone(transaction);
  }

  async complete(recordingId: string): Promise<void> {
    const db = await this.open();
    const store = db.transaction(RECORDINGS, 'readwrite').objectStore(RECORDINGS);
    const request = store.get(recordingId);
    await requestResult(request);
    const document = request.result as RecordingDocument | undefined;
    if (!document) throw new Error('Recording session no longer exists.');
    document.status = 'completed';
    await requestResult(store.put(document));
  }

  async load(recordingId: string): Promise<MotionRecording> {
    const db = await this.open();
    const transaction = db.transaction([RECORDINGS, CHUNKS], 'readonly');
    const documentRequest = transaction.objectStore(RECORDINGS).get(recordingId);
    const chunksRequest = transaction.objectStore(CHUNKS).index('recordingId').getAll(recordingId);
    await Promise.all([requestResult(documentRequest), requestResult(chunksRequest)]);
    const document = documentRequest.result as RecordingDocument | undefined;
    if (!document) throw new Error('Recording was not found.');
    const chunks = (chunksRequest.result as StoredChunk[]).sort((a, b) => a.index - b.index);
    return parseMotionRecording({ ...document, frames: chunks.flatMap((chunk) => chunk.frames) });
  }

  async import(recording: MotionRecording): Promise<string> {
    let validated = parseMotionRecording(recording);
    if ((await this.list()).some((item) => item.id === validated.id)) {
      validated = parseMotionRecording({ ...validated, id: crypto.randomUUID() });
    }
    const { frames, ...header } = validated;
    await this.create(header);
    for (let index = 0; index < frames.length; index += 60) {
      await this.appendChunk(validated.id, index / 60, frames.slice(index, index + 60));
    }
    await this.complete(validated.id);
    return validated.id;
  }

  async remove(recordingId: string): Promise<void> {
    const db = await this.open();
    const transaction = db.transaction([RECORDINGS, CHUNKS], 'readwrite');
    const chunkStore = transaction.objectStore(CHUNKS);
    const keys = chunkStore.index('recordingId').getAllKeys(recordingId);
    keys.onsuccess = () => keys.result.forEach((key) => chunkStore.delete(key));
    transaction.objectStore(RECORDINGS).delete(recordingId);
    await transactionDone(transaction);
  }

  private open(): Promise<IDBDatabase> {
    if (typeof indexedDB === 'undefined')
      return Promise.reject(new Error('IndexedDB is unavailable.'));
    this.database ??= new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        request.result.createObjectStore(RECORDINGS, { keyPath: 'id' });
        const chunks = request.result.createObjectStore(CHUNKS, { keyPath: 'key' });
        chunks.createIndex('recordingId', 'recordingId');
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(request.error ?? new Error('Could not open local recordings.'));
      request.onblocked = () =>
        reject(new Error('Recording library upgrade is blocked by another tab.'));
    });
    return this.database;
  }
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed.'));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction failed.'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction aborted.'));
  });
}
