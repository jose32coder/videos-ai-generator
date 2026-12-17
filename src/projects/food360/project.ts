import type { ProjectDefinition } from "../../core/types";
import { Food360Promo } from "./Food360Promo";
import { Scene01Intro } from "./scenes/Scene01Intro";
import { Scene02Client } from "./scenes/Scene02Client";
import { Scene03Orders } from "./scenes/Scene03Orders";
import { Scene04KdsTables } from "./scenes/Scene04KdsTables";
import { Scene05Analytics } from "./scenes/Scene05Analytics";
import { Scene06Outro } from "./scenes/Scene06Outro";
import {
  SCENES,
  TOTAL_DURATION_FRAMES,
  VIDEO_FPS,
} from "./styles/timeline";

export const food360Project: ProjectDefinition = {
  slug: "food360",
  name: "Food360",
  folderName: "Food360",
  fps: VIDEO_FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
  compositions: [
    {
      id: "Food360Promo",
      format: "16x9",
      component: Food360Promo,
      defaultProps: {
        showSubtitles: true,
        enableVoiceover: true,
        voiceVariant: "male",
      },
    },
    {
      id: "Food360Promo-9x16",
      format: "9x16",
      component: Food360Promo,
      defaultProps: {
        showSubtitles: true,
        enableVoiceover: true,
        voiceVariant: "male",
      },
    },
    {
      id: "Food360Promo-Mujer",
      format: "16x9",
      component: Food360Promo,
      defaultProps: {
        showSubtitles: true,
        enableVoiceover: true,
        voiceVariant: "female",
      },
    },
  ],
  scenes: [
    {
      id: SCENES.intro.id,
      component: Scene01Intro,
      durationInFrames: SCENES.intro.durationInFrames,
    },
    {
      id: SCENES.client.id,
      component: Scene02Client,
      durationInFrames: SCENES.client.durationInFrames,
    },
    {
      id: SCENES.orders.id,
      component: Scene03Orders,
      durationInFrames: SCENES.orders.durationInFrames,
    },
    {
      id: SCENES.kdsAndTables.id,
      component: Scene04KdsTables,
      durationInFrames: SCENES.kdsAndTables.durationInFrames,
    },
    {
      id: SCENES.analytics.id,
      component: Scene05Analytics,
      durationInFrames: SCENES.analytics.durationInFrames,
    },
    {
      id: SCENES.outro.id,
      component: Scene06Outro,
      durationInFrames: SCENES.outro.durationInFrames,
    },
  ],
};
