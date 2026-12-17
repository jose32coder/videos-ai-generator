import type { ProjectDefinition } from "../core/types";
import { food360Project } from "./food360/project";
// <PROJECT_IMPORTS>

/**
 * Registro central de proyectos audiovisuales del estudio `videos-ai`.
 * `pnpm run new:project` registra aquí automáticamente cada proyecto nuevo.
 */
export const PROJECTS: readonly ProjectDefinition[] = [
  food360Project,
  // <PROJECT_LIST>
];
