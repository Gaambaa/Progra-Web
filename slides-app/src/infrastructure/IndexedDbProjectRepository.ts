import type { Project } from '../models/Project';
import type { IProjectRepository } from '../models/ports/IProjectRepository';

const STORE = 'projects';

export class IndexedDbProjectRepository implements IProjectRepository {
  private readonly dbName: string;

  constructor(dbName = 'slides-app') {
    this.dbName = dbName;
  }

  // Abre (o crea) la base de datos. La primera vez crea el "object store".
  private openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Ejecuta una operación sobre el store y devuelve su resultado como Promise.
  private async run<T>(
    mode: IDBTransactionMode,
    operation: (store: IDBObjectStore) => IDBRequest,
  ): Promise<T> {
    const db = await this.openDb();
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = operation(tx.objectStore(STORE));
      tx.oncomplete = () => {
        db.close();
        resolve(request.result as T);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  }

  getAll(): Promise<Project[]> {
    return this.run<Project[]>('readonly', (store) => store.getAll());
  }

  getById(id: string): Promise<Project | undefined> {
    return this.run<Project | undefined>('readonly', (store) => store.get(id));
  }

  async save(project: Project): Promise<void> {
    await this.run('readwrite', (store) => store.put(project));
  }

  async delete(id: string): Promise<void> {
    await this.run('readwrite', (store) => store.delete(id));
  }
}
