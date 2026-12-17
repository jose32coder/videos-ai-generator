import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { computeDuckedMusicVolume } from "../../core/audio/ducking";
import { SubtitleOverlay } from "../../core/components/SubtitleOverlay";
import { VoiceoverTrack } from "../../core/components/VoiceoverTrack";
import type { PromoBaseProps } from "../../core/types";
import {
  FOOD360_SUBTITLE_CUES,
  getFood360VoiceoverSegments,
} from "./audio/voiceover";
import { Scene01Intro } from "./scenes/Scene01Intro";
import { Scene02Client } from "./scenes/Scene02Client";
import { Scene03Orders } from "./scenes/Scene03Orders";
import { Scene04KdsTables } from "./scenes/Scene04KdsTables";
import { Scene05Analytics } from "./scenes/Scene05Analytics";
import { Scene06Outro } from "./scenes/Scene06Outro";
import { FONT_FAMILY } from "./styles/theme";
import { SCENES, TRANSITION_FRAMES } from "./styles/timeline";

// Curva spring amortiguada de 15 frames exactos (sin aceleración lineal brusca ni tirones de slide 1920px)
const SMOOTH_TIMING = springTiming({
  config: { damping: 200 },
  durationInFrames: TRANSITION_FRAMES,
  durationRestThreshold: 0.001,
});

export type Food360PromoProps = PromoBaseProps;

export const Food360Promo: React.FC<Food360PromoProps> = ({
  showSubtitles = true,
  enableVoiceover = true,
  voiceVariant = "male",
}) => {
  const voiceSegments = getFood360VoiceoverSegments(voiceVariant);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0A0A" }}>
      <Audio
        src={staticFile("projects/food360/audio/food360-theme.wav")}
        volume={(f) =>
          computeDuckedMusicVolume(
            f,
            voiceSegments,
            enableVoiceover,
            0.72,
            0.22,
          )
        }
      />

      <VoiceoverTrack
        segments={voiceSegments}
        enabled={enableVoiceover}
        volume={1.0}
      />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENES.intro.durationInFrames}>
          <Scene01Intro />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={SMOOTH_TIMING} />

        <TransitionSeries.Sequence durationInFrames={SCENES.client.durationInFrames}>
          <Scene02Client />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={SMOOTH_TIMING} />

        <TransitionSeries.Sequence durationInFrames={SCENES.orders.durationInFrames}>
          <Scene03Orders />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={SMOOTH_TIMING} />

        <TransitionSeries.Sequence durationInFrames={SCENES.kdsAndTables.durationInFrames}>
          <Scene04KdsTables />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={SMOOTH_TIMING} />

        <TransitionSeries.Sequence durationInFrames={SCENES.analytics.durationInFrames}>
          <Scene05Analytics />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={SMOOTH_TIMING} />

        <TransitionSeries.Sequence durationInFrames={SCENES.outro.durationInFrames}>
          <Scene06Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <SubtitleOverlay
        cues={FOOD360_SUBTITLE_CUES}
        enabled={showSubtitles}
        fontFamily={FONT_FAMILY.sans}
      />
    </AbsoluteFill>
  );
};
