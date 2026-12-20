import { Config } from '@remotion/cli/config';
import { existsSync } from 'fs';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer('angle');
Config.setConcurrency(3);
// Cloud container ships a pre-installed headless shell; elsewhere Remotion downloads its own.
const SHELL = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (existsSync(SHELL)) Config.setBrowserExecutable(SHELL);
