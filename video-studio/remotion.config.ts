import { Config } from "@remotion/cli/config";

Config.setEntryPoint("src/index.ts");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
// `npm run trailer` fija el bitrate, que no admite CRF a la vez.
if (!process.env.CON_BITRATE) Config.setCrf(18);
Config.setOverwriteOutput(true);
if (process.env.REMOTION_CHROME) {
  Config.setBrowserExecutable(process.env.REMOTION_CHROME);
}
