declare const __APP_VERSION__: string
declare const __BUILD_DATE__: string

/** package.json sürümü; derleme sırasında Vite tarafından gömülür */
export const APP_VERSION: string = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0-dev'
export const BUILD_DATE: string = typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : ''
