import type { Slide } from './Slide';

export interface Project {
  id: string;
  name: string;
  author: string;
  topic: string;
  createdAt: string;
  updatedAt: string;
  slides: Slide[];
}
