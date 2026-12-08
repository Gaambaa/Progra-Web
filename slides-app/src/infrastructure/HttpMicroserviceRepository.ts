
import type { Project } from '../models/Project';
import type { IProjectRepository } from '../models/ports/IProjectRepository';

export class HttpMicroserviceRepository implements IProjectRepository {

    private readonly apiUrl = '/api/projects';
    private knownIds = new Set<string>();

    // GET - Obtener todos los proyectos
    async getAll(): Promise<Project[]> {
        const response = await fetch(this.apiUrl);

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

        return fetch(url, {
            method,

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(project)
        });
    }

    // DELETE - Eliminar proyecto
    async delete(id: string): Promise<void> {
        const response = await fetch(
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
