/**
 * The app's version, as shown in Settings. It is written in one place —
 * package.json — and read from there, so the screens cannot drift from it.
 */
import pkg from "../package.json";

export const APP_VERSION: string = pkg.version;
