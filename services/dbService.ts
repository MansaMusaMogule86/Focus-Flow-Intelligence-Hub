import { SavedReport, Message, Attachment } from '../types';

const DB_NAME = 'FFE_Hub_Database';
const DB_VERSION = 3; // Incremented for robust initialization
const STORE_NAME = 'reports';
const DRAFTS_STORE = 'drafts';

export interface ModuleDraft {
  moduleId: string;
  userId: string;
  messages: any[];
  isUnlocked: boolean;
  attachments: Attachment[];
  timestamp: number;
}

export class DBService {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<IDBDatabase> | null = null;

  private async getDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('userId', 'userId', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
        
        if (!db.objectStoreNames.contains(DRAFTS_STORE)) {
          db.createObjectStore(DRAFTS_STORE, { keyPath: 'moduleId' });
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve(this.db);
      };

      request.onerror = (event) => {
        this.initPromise = null;
        reject((event.target as IDBOpenDBRequest).error);
      };
    });

    return this.initPromise;
  }

  async saveReport(report: SavedReport): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(report);
      
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      request.onerror = () => reject(request.error);
    });
  }

  async getReportsByUser(userId: string): Promise<SavedReport[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      
      let request;
      if (userId === 'all') {
        // Correctly return all reports if 'all' is requested (used for global audits)
        request = store.getAll();
      } else {
        const index = store.index('userId');
        request = index.getAll(userId);
      }

      request.onsuccess = () => {
        const results = (request.result as SavedReport[]) || [];
        resolve(results.sort((a, b) => b.timestamp - a.timestamp));
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getReport(id: string): Promise<SavedReport | null> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteReport(id: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async upsertDraft(draft: ModuleDraft): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(DRAFTS_STORE, 'readwrite');
      const store = transaction.objectStore(DRAFTS_STORE);
      store.put(draft);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async getDraft(moduleId: string): Promise<ModuleDraft | null> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(DRAFTS_STORE, 'readonly');
      const store = transaction.objectStore(DRAFTS_STORE);
      const request = store.get(moduleId);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteDraft(moduleId: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(DRAFTS_STORE, 'readwrite');
      const store = transaction.objectStore(DRAFTS_STORE);
      const request = store.delete(moduleId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async migrateFromLocalStorage(userId: string): Promise<void> {
    const legacyData = localStorage.getItem('coach_kay_reports');
    if (!legacyData) return;
    try {
      const reports: SavedReport[] = JSON.parse(legacyData);
      const userReports = reports.filter(r => r.userId === userId);
      for (const report of userReports) {
        await this.saveReport(report);
      }
      const remainingReports = reports.filter(r => r.userId !== userId);
      if (remainingReports.length === 0) {
        localStorage.removeItem('coach_kay_reports');
      } else {
        localStorage.setItem('coach_kay_reports', JSON.stringify(remainingReports));
      }
    } catch (e) {
      console.error("Migration fault:", e);
    }
  }
}

export const dbService = new DBService();