import { Config } from "@remotion/cli/config";

// Mestre em qualidade alta; a versão leve do site sai do scripts/montar-video-jornada.py.
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(17);
Config.setPixelFormat("yuv420p");
