// lib/StorageManager.ts - Better storage for large data
interface StorageManager {
    saveEvents: (events: any) => Promise<void>;
    loadEvents: () => Promise<any>;
    clearEvents: () => Promise<void>;
  }
  
  class IndexedDBManager implements StorageManager {
    private dbName = 'breaking-history-db';
    private version = 1;
    private storeName = 'events';
  
    private async openDB(): Promise<IDBDatabase> {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(this.dbName, this.version);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        
        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains(this.storeName)) {
            db.createObjectStore(this.storeName);
          }
        };
      });
    }
  
    async saveEvents(events: any): Promise<void> {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      
      return new Promise((resolve, reject) => {
        const request = store.put(events, 'events-data');
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
      });
    }
  
    async loadEvents(): Promise<any> {
      try {
        const db = await this.openDB();
        const transaction = db.transaction([this.storeName], 'readonly');
        const store = transaction.objectStore(this.storeName);
        
        return new Promise((resolve, reject) => {
          const request = store.get('events-data');
          request.onerror = () => reject(request.error);
          request.onsuccess = () => resolve(request.result || {});
        });
      } catch (error) {
        console.log('IndexedDB not available, using empty data');
        return {};
      }
    }
  
    async clearEvents(): Promise<void> {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      
      return new Promise((resolve, reject) => {
        const request = store.clear();
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
      });
    }
  }
  
  class LocalStorageManager implements StorageManager {
    async saveEvents(events: any): Promise<void> {
      try {
        localStorage.setItem('breaking-history-events-v2', JSON.stringify(events));
      } catch (error) {
        throw new Error('LocalStorage quota exceeded. Please clear some data or use a different storage method.');
      }
    }
  
    async loadEvents(): Promise<any> {
      try {
        const stored = localStorage.getItem('breaking-history-events-v2');
        return stored ? JSON.parse(stored) : {};
      } catch (error) {
        console.error('Error loading from localStorage:', error);
        return {};
      }
    }
  
    async clearEvents(): Promise<void> {
      localStorage.removeItem('breaking-history-events-v2');
    }
  }
  
  // Use IndexedDB if available, fallback to localStorage
  export const storageManager: StorageManager = (() => {
    if (typeof window !== 'undefined' && window.indexedDB) {
      return new IndexedDBManager();
    }
    return new LocalStorageManager();
  })();
  
  // Helper to estimate storage size
  export const getStorageSize = (obj: any): string => {
    const size = JSON.stringify(obj).length;
    if (size < 1024) return `${size} bytes`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / 1024 / 1024).toFixed(1)} MB`;
  };