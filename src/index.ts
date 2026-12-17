import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";
import { ensureLocalFontsLoaded } from "./projects/food360/styles/fonts";

ensureLocalFontsLoaded();
registerRoot(RemotionRoot);
