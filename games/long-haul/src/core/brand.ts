// The LogistMate logo (same artwork as the website navbar), used on the intro screen,
// job board, cab doors, trailer sides and tank decals.
import logoUrl from '../assets/logistmate-logo.png';

export const LOGO_URL: string = logoUrl;
/** Width ÷ height of the logo artwork. */
export const LOGO_ASPECT = 1131 / 240;
/** Brand colours taken from the logo. */
export const BRAND_NAVY = '#25225c';
export const BRAND_SKY = '#51c8ee';

export const logoImage = new Image();
logoImage.src = logoUrl;
/** Resolves once the logo can be drawn onto canvases (never rejects). */
export const logoReady: Promise<void> = logoImage.decode().catch(() => undefined);
