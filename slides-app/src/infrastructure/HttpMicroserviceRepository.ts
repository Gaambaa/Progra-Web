
import type { Project } from '../models/Project';
import type { IProjectRepository } from '../models/ports/IProjectRepository';

export class HttpMicroserviceRepository implements IProjectRepository {

    private readonly apiUrl = '/api/projects';
    private knownIds = new Set<string>();
    private readonly token: string;
    private readonly onUnauthorized: () => void;

    // token: JWT que se manda en cada petición
    // onUnauthorized: se llama si el backend responde 401 (token vencido o inválido)
    constructor(token: string, onUnauthorized: () => void = () => {}) {
        this.token = token;
        this.onUnauthorized = onUnauthorized;
    }

    // Agrega el header Authorization y maneja el 401 en un solo lugar
    private async request(url: string, init: RequestInit = {}): Promise<Response> {
        const response = await fetch(url, {
            ...init,
            headers: {
                ...init.headers,
                Authorization: `Bearer ${this.token}`
            }
        });

        if (response.status === 401) {
            this.onUnauthorized();
            throw new Error('Tu sesión expiró. Vuelve a iniciar sesión.');
        }

        return response;
    }

    // GET - Obtener todos los proyectos
    async getAll(): Promise<Project[]> {
        const response = await this.request(this.apiUrl);

        if (!response.ok) {
            throw new Error('Error al obtener proyectos');
        }

        const projects: Project[] = await response.json();

        this.knownIds = new Set(projects.map(project => project.id));

        return projects;
    }

    // Obtener un proyecto por su ID
    async getById(id: string): Promise<Project | undefined> {
        const projects = await this.getAll();

        return projects.find(project => project.id === id);
    }

    // POST y PATCH - Guardar o actualizar
    async save(project: Project): Promise<void> {
        let response = this.knownIds.has(project.id)
            ? await this.send('PATCH', project)
            : await this.send('POST', project);

        // Si el proyecto ya existía en el servidor (409), se actualiza
        if (response.status === 409) {
            response = await this.send('PATCH', project);
        }

        if (!response.ok) {
            throw new Error('Error al guardar el proyecto');
        }

        this.knownIds.add(project.id);
    }

    private send(method: 'POST' | 'PATCH', project: Project): Promise<Response> {
        const url = method === 'PATCH'
            ? `${this.apiUrl}/${encodeURIComponent(project.id)}`
            : this.apiUrl;

        return this.request(url, {
            method,

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(project)
        });
    }

    // DELETE - Eliminar proyecto
    async delete(id: string): Promise<void> {
        const response = await this.request(
            `${this.apiUrl}/${encodeURIComponent(id)}`,
            {
                method: 'DELETE'
            }
        );

        if (!response.ok) {
            throw new Error('Error al eliminar el proyecto');
        }

        this.knownIds.delete(id);
    }
}
