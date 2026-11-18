import { profile } from './profile.ts';
import { experiences } from './experience.ts';
import { projects } from './projects.ts';
import { skills } from './skills.ts';
import { contributions } from './contributions.ts';
import type { Content } from '../lib/content/types.ts';
export const content: Content = { profile, experiences, projects, skills, contributions };
