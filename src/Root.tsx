import React from "react";
import { Composition, Folder } from "remotion";
import { VIDEO_FORMATS } from "./core/formats";
import { PROJECTS } from "./projects/registry";

function toRemotionFolderName(raw: string, fallback: string): string {
  const cleaned = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || fallback;
}

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {PROJECTS.map((project) => (
        <Folder
          key={project.slug}
          name={toRemotionFolderName(project.folderName, project.slug)}
        >
          {project.compositions.map((comp) => {
            const spec = VIDEO_FORMATS[comp.format];
            return (
              <Composition
                key={comp.id}
                id={comp.id}
                component={comp.component as React.ComponentType<Record<string, unknown>>}
                durationInFrames={project.durationInFrames}
                fps={project.fps}
                width={spec.width}
                height={spec.height}
                defaultProps={comp.defaultProps as Record<string, unknown>}
              />
            );
          })}

          {project.scenes && project.scenes.length > 0 ? (
            <Folder name="Escenas">
              {project.scenes.map((scene) => {
                const primaryFormat =
                  VIDEO_FORMATS[project.compositions[0]?.format ?? "16x9"];
                return (
                  <Composition
                    key={`${project.slug}-${scene.id}`}
                    id={scene.id}
                    component={scene.component}
                    durationInFrames={scene.durationInFrames}
                    fps={project.fps}
                    width={primaryFormat.width}
                    height={primaryFormat.height}
                  />
                );
              })}
            </Folder>
          ) : null}
        </Folder>
      ))}
    </>
  );
};
