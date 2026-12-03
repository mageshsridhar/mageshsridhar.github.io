/**
 * <animations-word> — the "animations" wordmark from the hero, drawn and
 * animated entirely in code (SVG + requestAnimationFrame, no GIF / Lottie).
 *
 * The dotless "i" stems, the "t" and a single dot are separate shapes: the dot
 * bounces on the first "i", arcs over onto the "t", nudges its crossbar and
 * hops back, on a 6.2s loop. Timings and easing curves are taken from the
 * original animation so it moves the same way.
 *
 * Usage:  <script src="components/animations-word.js"></script>
 *         <animations-word></animations-word>
 * Color follows the CSS `color` property; size follows the element's width.
 * The ball and the "t" pick up an accent color for part of the loop: the ball turns
 * the accent on its first bounce on the first "i", the "t" turns when the ball lands
 * on it, and both fade back on the ball's bounce on the "t" after the crossbar wave. Set the accent with the CSS variable
 * `--animations-accent` (default #72625d).
 * Respects prefers-reduced-motion and pauses when scrolled out of view.
 * Optional `delay="ms"` holds the first frame before the loop starts.
 */
(() => {
  const FPS = 100, FRAMES = 620;           // 6.2 second loop
  const ORIGIN = [134.84, 90.01];                          // drawing origin inside the viewBox
  const VIEWBOX = "5 4 259 111";

  // Static letter outlines: "an", "ma", "ons" (both i's and the t are animated parts below)
  const GLYPHS = "M-128.1 9.42C-128.1 6.67 -127.58 4.25 -126.54 2.17C-125.5 0.09 -124.08 -1.51 -122.29 -2.63C-120.5 -3.75 -118.5 -4.31 -116.29 -4.31C-114.4 -4.31 -112.75 -3.92 -111.32 -3.15C-109.9 -2.39 -108.8 -1.38 -108.04 -0.13L-108.04 -3.92L-99.83 -3.92L-99.83 22.86L-108.04 22.86L-108.04 19.07C-108.84 20.32 -109.95 21.33 -111.37 22.09C-112.8 22.86 -114.45 23.25 -116.34 23.25C-118.52 23.25 -120.5 22.68 -122.29 21.54C-124.08 20.41 -125.5 18.79 -126.54 16.69C-127.58 14.6 -128.1 12.17 -128.1 9.42L-128.1 9.42ZM-108.04 9.47C-108.04 7.42 -108.6 5.81 -109.74 4.62C-110.88 3.44 -112.26 2.85 -113.89 2.85C-115.52 2.85 -116.91 3.43 -118.04 4.6C-119.18 5.77 -119.75 7.37 -119.75 9.42C-119.75 11.47 -119.18 13.09 -118.04 14.29C-116.91 15.49 -115.52 16.09 -113.89 16.09C-112.26 16.09 -110.88 15.5 -109.74 14.32C-108.6 13.13 -108.04 11.52 -108.04 9.47L-108.04 9.47ZM-80.56 -4.21C-77.42 -4.21 -74.92 -3.19 -73.04 -1.16C-71.17 0.87 -70.24 3.66 -70.24 7.21L-70.24 22.86L-78.4 22.86L-78.4 8.32C-78.4 6.53 -78.86 5.13 -79.79 4.14C-80.72 3.15 -81.96 2.65 -83.53 2.65C-85.1 2.65 -86.35 3.15 -87.28 4.14C-88.2 5.13 -88.67 6.53 -88.67 8.32L-88.67 22.86L-96.88 22.86L-96.88 -3.92L-88.67 -3.92L-88.67 -0.37C-87.84 -1.55 -86.72 -2.49 -85.31 -3.18C-83.9 -3.87 -82.32 -4.21 -80.56 -4.21L-80.56 -4.21ZM-22.04 -4.21C-18.72 -4.21 -16.07 -3.2 -14.1 -1.19C-12.13 0.83 -11.15 3.63 -11.15 7.21L-11.15 22.86L-19.31 22.86L-19.31 8.32C-19.31 6.59 -19.76 5.25 -20.68 4.31C-21.59 3.37 -22.84 2.89 -24.44 2.89C-26.04 2.89 -27.3 3.37 -28.21 4.31C-29.12 5.25 -29.58 6.59 -29.58 8.32L-29.58 22.86L-37.74 22.86L-37.74 8.32C-37.74 6.59 -38.2 5.25 -39.11 4.31C-40.02 3.37 -41.28 2.89 -42.88 2.89C-44.48 2.89 -45.73 3.37 -46.64 4.31C-47.56 5.25 -48.01 6.59 -48.01 8.32L-48.01 22.86L-56.22 22.86L-56.22 -3.92L-48.01 -3.92L-48.01 -0.56C-47.18 -1.68 -46.09 -2.57 -44.75 -3.23C-43.4 -3.88 -41.88 -4.21 -40.19 -4.21C-38.17 -4.21 -36.37 -3.78 -34.79 -2.91C-33.2 -2.05 -31.96 -0.82 -31.07 0.78C-30.14 -0.69 -28.88 -1.89 -27.28 -2.82C-25.68 -3.75 -23.93 -4.21 -22.04 -4.21L-22.04 -4.21ZM-10.02 9.42C-10.02 6.67 -9.5 4.25 -8.46 2.17C-7.42 0.09 -6.0 -1.51 -4.21 -2.63C-2.42 -3.75 -0.42 -4.31 1.79 -4.31C3.68 -4.31 5.33 -3.92 6.76 -3.15C8.18 -2.39 9.28 -1.38 10.04 -0.13L10.04 -3.92L18.25 -3.92L18.25 22.86L10.04 22.86L10.04 19.07C9.24 20.32 8.13 21.33 6.71 22.09C5.28 22.86 3.63 23.25 1.74 23.25C-0.44 23.25 -2.42 22.68 -4.21 21.54C-6.0 20.41 -7.42 18.79 -8.46 16.69C-9.5 14.6 -10.02 12.17 -10.02 9.42L-10.02 9.42ZM10.04 9.47C10.04 7.42 9.48 5.81 8.34 4.62C7.2 3.44 5.82 2.85 4.19 2.85C2.56 2.85 1.17 3.43 0.04 4.6C-1.1 5.77 -1.67 7.37 -1.67 9.42C-1.67 11.47 -1.1 13.09 0.04 14.29C1.17 15.49 2.56 16.09 4.19 16.09C5.82 16.09 7.2 15.5 8.34 14.32C9.48 13.13 10.04 11.52 10.04 9.47L10.04 9.47ZM60.9 23.25C58.28 23.25 55.92 22.69 53.82 21.57C51.72 20.45 50.08 18.85 48.88 16.77C47.68 14.69 47.08 12.25 47.08 9.47C47.08 6.72 47.68 4.29 48.9 2.2C50.12 0.1 51.78 -1.51 53.89 -2.63C56.0 -3.75 58.37 -4.31 61.0 -4.31C63.62 -4.31 65.99 -3.75 68.1 -2.63C70.21 -1.51 71.88 0.1 73.09 2.2C74.31 4.29 74.92 6.72 74.92 9.47C74.92 12.22 74.3 14.65 73.07 16.74C71.84 18.84 70.16 20.45 68.03 21.57C65.9 22.69 63.52 23.25 60.9 23.25L60.9 23.25ZM60.9 16.14C62.47 16.14 63.8 15.57 64.91 14.41C66.01 13.26 66.56 11.61 66.56 9.47C66.56 7.33 66.03 5.68 64.96 4.53C63.88 3.37 62.56 2.8 61.0 2.8C59.4 2.8 58.07 3.37 57.01 4.5C55.96 5.64 55.43 7.29 55.43 9.47C55.43 11.61 55.95 13.26 56.99 14.41C58.03 15.57 59.33 16.14 60.9 16.14L60.9 16.14ZM92.6 -4.21C95.74 -4.21 98.24 -3.19 100.12 -1.16C101.99 0.87 102.92 3.66 102.92 7.21L102.92 22.86L94.76 22.86L94.76 8.32C94.76 6.53 94.3 5.13 93.37 4.14C92.44 3.15 91.2 2.65 89.63 2.65C88.06 2.65 86.81 3.15 85.88 4.14C84.96 5.13 84.49 6.53 84.49 8.32L84.49 22.86L76.28 22.86L76.28 -3.92L84.49 -3.92L84.49 -0.37C85.32 -1.55 86.44 -2.49 87.85 -3.18C89.26 -3.87 90.84 -4.21 92.6 -4.21L92.6 -4.21ZM116.53 23.25C114.2 23.25 112.12 22.85 110.29 22.05C108.47 21.25 107.03 20.15 105.97 18.76C104.92 17.37 104.32 15.81 104.2 14.08L112.31 14.08C112.4 15.01 112.84 15.76 113.6 16.33C114.37 16.91 115.32 17.2 116.44 17.2C117.46 17.2 118.25 17.0 118.81 16.6C119.37 16.2 119.65 15.68 119.65 15.04C119.65 14.27 119.25 13.7 118.45 13.33C117.65 12.97 116.36 12.56 114.56 12.11C112.64 11.66 111.04 11.19 109.76 10.69C108.48 10.2 107.38 9.41 106.45 8.34C105.52 7.27 105.06 5.82 105.06 4.0C105.06 2.46 105.48 1.06 106.33 -0.2C107.18 -1.47 108.43 -2.47 110.08 -3.2C111.72 -3.94 113.68 -4.31 115.96 -4.31C119.32 -4.31 121.96 -3.47 123.9 -1.81C125.84 -0.15 126.95 2.06 127.24 4.81L119.65 4.81C119.52 3.89 119.12 3.15 118.43 2.61C117.74 2.06 116.84 1.79 115.72 1.79C114.76 1.79 114.02 1.97 113.51 2.34C113.0 2.71 112.74 3.21 112.74 3.85C112.74 4.62 113.15 5.2 113.96 5.58C114.78 5.97 116.05 6.35 117.78 6.73C119.76 7.25 121.38 7.75 122.63 8.25C123.88 8.74 124.97 9.54 125.92 10.65C126.86 11.75 127.35 13.23 127.38 15.09C127.38 16.65 126.94 18.05 126.06 19.29C125.18 20.52 123.92 21.49 122.27 22.19C120.62 22.89 118.71 23.25 116.53 23.25L116.53 23.25Z";

  // Animated parts. Each value is either static {v} or keyframed {kf:[frame, value, ease, to?, ti?]},
  // where ease is a cubic-bezier [x1,y1,x2,y2] and to/ti bend the dot's flight path into an arc.
  const PARTS = [
    {"id":"iStem","kind":"rect","pos":{"kf":[[0,[-63.384,9.312],[0.4,0,0.8,1]],[48,[-63.384,9.312],[0.4,0,0.8,1]],[66,[-63.384,10.287],[0.4,0,0.8,1]],[90,[-63.384,9.495],null]]},"size":{"kf":[[0,[8.375,27],[0.4,0,0.8,1]],[48,[8.375,27.0],[0.4,0,0.8,1]],[66,[8.375,25.05],[0.4,0,0.8,1]],[90,[8.375,26.634],null]]}},
    {"id":"iStem2","kind":"rect","pos":{"v":[41.928,9.312]},"size":{"v":[8.375,27]}},
    {"id":"dot","kind":"ellipse","pos":{"kf":[[0,[-63.384,0.624],[0.4,0,0.8,1]],[48,[-63.384,-11.316],[0.4,0,0.8,1]],[66,[-63.384,-5.488],[0.4,0,0.8,1]],[90,[-63.384,-11.316],[0.2,0,0.74,1.17],[-4.016,-71.139],[-0.357,-79.317]],[240,[26.38,-29.681],[0.167,0.167,0.833,0.833],[0.014,3.023],[0.269,-3.378]],[260,[26.616,-34.891],[0.167,0.167,0.833,0.833],[0.014,3.023],[0.269,-3.378]],[293,[26.616,-34.891],[0.4,0,0.8,1],[-2.946,-2.416],[4.629,-2.416]],[326,[15.253,-34.891],[0.4,0,0.8,1],[0.001,-0.001],[0.011,0.009]],[374,[15.253,-34.891],[0.4,0,0.8,1],[1.124,-1.584],[-2.55,-3.562]],[421,[26.616,-34.891],[0.4,0,0.8,1],[0.005,0.011],[0.005,0.011]],[460,[26.616,-34.891],[0.4,0,0.8,1],[-0.097,2.777],[0.139,-5.598]],[500,[26.38,-25.931],[0.4,0,0.8,1]],[520,[26.38,-35.931],[0.4,0,0.8,1],[12.335,-33.048],[1.526,-58.23]],[610,[41.842,1.841],null]]},"size":{"kf":[[0,[8,8],[0.4,0,0.8,1]],[48,[9.63,9.63],[0.4,0,0.8,1]],[66,[9.63,7],[0.4,0,0.8,1]],[90,[9.63,12],[0.167,0.167,0.833,0.833]],[218,[9.63,12],[0.167,0.167,0.833,0.833]],[240,[9.63,8],[0.167,0.167,0.833,0.833]],[260,[9.63,9.63],[0.167,0.167,0.833,0.833]],[293,[9.63,9.63],[0.4,0,0.8,1]],[421,[9.63,9.63],[0.4,0,0.8,1]],[460,[9.63,9.63],[0.4,0,0.8,1]],[481,[9.63,11],[0.4,0,0.8,1]],[500,[9.63,8],[0.4,0,0.8,1]],[520,[9.63,12],[0.4,0,0.8,1]],[556,[8.318,9.506],[0.167,0.167,0.833,0.833]],[565,[8.22,11],[0.167,0.167,0.833,0.833]],[577,[7.965,11],[0.167,0.167,0.833,0.833]],[610,[7,7],null]]},"rot":{"kf":[[90,[0],[0.4,0,0.8,1]],[133,[26.932],[0.4,0,0.8,1]],[153,[60.61],[0.4,0,0.8,1]],[161,[95.641],[0.4,0,0.8,1]],[175,[146.106],[0.4,0,0.8,1]],[198,[180.348],[0.167,0.167,0.833,0.833]],[218,[180.348],[0.167,0.167,0.833,0.833]],[421,[180.348],[0.167,0.167,0.833,0.833]],[460,[0],[0.167,0.167,0.833,0.833]],[481,[0],[0.167,0.167,0.833,0.833]],[500,[0],[0.167,0.167,0.833,0.833]],[520,[0],[0.4,0,0.8,1]],[533,[6],[0.4,0,0.8,1]],[545,[80.348],[0.167,0.167,0.833,0.833]],[556,[160.037],[0.42,0,1,1]],[565,[178.055],null]]}},
    {"id":"barLeft","kind":"stroke","pos":{"v":[19.833,-15.063]},"path":{"kf":[[0,{"v":[[-2.61,0],[2.61,0]],"i":[[0,0],[0,0]],"o":[[0,0],[0,0]]},[0.167,0.167,0.833,0.833]],[280,{"v":[[-2.61,0],[2.61,0]],"i":[[0,0],[0,0]],"o":[[0,0],[0,0]]},[0.167,0.167,0.833,0.833]],[293,{"v":[[-5.75,0],[2.61,0]],"i":[[0,0],[0,0]],"o":[[1.12,0],[0,0]]},[0.4,0,0.8,1]],[302,{"v":[[-7.13,4.06],[2.61,0]],"i":[[0,0],[0,0]],"o":[[5.62,-4.0],[0,0]]},[0.4,0,0.8,1]],[303,{"v":[[-7.13,4.09],[2.61,0]],"i":[[0,0],[0,0]],"o":[[4.91,-3.39],[0,0]]},[0.167,0.167,0.833,0.833]],[315,{"v":[[-7.63,6.44],[2.61,0]],"i":[[0,0],[0,0]],"o":[[3.25,-5.62],[0,0]]},[0.4,0,0.8,1]],[326,{"v":[[-7.65,8.69],[2.61,0]],"i":[[0,0],[0,0]],"o":[[1.58,-8.15],[0,0]]},[0.4,0,0.8,1]],[374,{"v":[[-7.65,8.69],[2.61,0]],"i":[[0,0],[0,0]],"o":[[1.58,-8.15],[0,0]]},[0.4,0,0.8,1]],[400,{"v":[[-6.71,3.3],[2.61,0]],"i":[[0,0],[0,0]],"o":[[2.67,-2.38],[0,0]]},[0.4,0,0.8,1]],[421,{"v":[[-5.75,0],[2.61,0]],"i":[[0,0],[0,0]],"o":[[2.88,0],[0,0]]},[0.4,0,0.8,1]],[457,{"v":[[-2.61,0],[2.61,0]],"i":[[0,0],[0,0]],"o":[[0,0],[0,0]]},null]]},"width":8.5,"cap":"butt"},
    {"id":"barRight","kind":"stroke","pos":{"v":[33.413,-15.063]},"path":{"kf":[[0,{"v":[[-2.61,0],[0.14,0],[2.61,0]],"i":[[0,0],[0,0],[0,0]],"o":[[0,0],[0,0],[0,0]]},[0.167,0.167,0.833,0.833]],[280,{"v":[[-2.61,0],[0.14,0],[2.61,0]],"i":[[0,0],[0,0],[0,0]],"o":[[0,0],[0,0],[0,0]]},[0.4,0,0.8,1]],[293,{"v":[[-2.61,0],[3.41,0],[9.16,0]],"i":[[0,0],[-1.34,-0.0],[0,0]],"o":[[0,0],[1.34,0.0],[0,0]]},[0.4,0,0.8,1]],[310,{"v":[[-4.97,0],[3.41,0],[14.1,-12.47]],"i":[[0,0],[-6.62,-0.02],[0,0]],"o":[[0,0],[6.62,0.02],[0,0]]},[0.4,0,0.8,1]],[326,{"v":[[-4.97,0],[3.41,0],[3.41,-13.42]],"i":[[0,0],[-8.35,0],[0,0]],"o":[[0,0],[8.35,0],[0,0]]},[0.4,0,0.8,1]],[354,{"v":[[-4.97,0],[3.41,0],[14.1,-12.47]],"i":[[0,0],[-6.62,-0.02],[0,0]],"o":[[0,0],[6.62,0.02],[0,0]]},[0.4,0,0.8,1]],[374,{"v":[[-4.97,0],[3.41,0],[3.41,-13.42]],"i":[[0,0],[-8.35,0],[0,0]],"o":[[0,0],[8.35,0],[0,0]]},[0.4,0,0.8,1]],[393,{"v":[[-5.54,0],[3.41,0],[11.81,-12.26]],"i":[[0,0],[-7.1,-0.01],[0,0]],"o":[[1.7,0],[7.1,0.01],[0,0]]},[0.167,0.167,0.833,0.833]],[400,{"v":[[-5.75,0],[3.41,0],[14.1,-12.47]],"i":[[0,0],[-6.62,-0.02],[0,0]],"o":[[2.34,0],[6.62,0.02],[0,0]]},[0.4,0,0.8,1]],[421,{"v":[[-2.61,0],[3.41,0],[8.52,-8.98]],"i":[[0,0],[-5.04,0],[0,0]],"o":[[0,0],[5.04,0],[0,0]]},[0.4,0,0.8,1]],[425,{"v":[[-2.61,0],[3.41,0],[8.63,-8.24]],"i":[[0,0],[-4.96,0],[0,0]],"o":[[0,0],[4.96,0],[0,0]]},[0.167,0.167,0.833,0.833]],[440,{"v":[[-2.61,0],[3.41,0],[9.85,0]],"i":[[0,0],[-2.76,-0.01],[0,0]],"o":[[0,0],[2.76,0.01],[0,0]]},[0.4,0,0.8,1]],[457,{"v":[[-2.61,0],[0.14,0],[2.61,0]],"i":[[0,0],[0,0],[0,0]],"o":[[0,0],[0,0],[0,0]]},null]]},"width":8.5,"cap":"butt"},
    {"id":"tStem","kind":"stroke","pos":{"v":[26.616,-2.203]},"path":{"kf":[[0,{"v":[[0,-25.27],[0,-0.69],[0,21.64],[0,25.02]],"i":[[0,0],[0,0],[0,-7.22],[0,-0.58]],"o":[[0,0],[0,0],[0,1.59],[0,0]]},[0.167,0.167,0.833,0.833]],[216,{"v":[[0,-25.27],[0,-0.69],[0,21.64],[0,25.02]],"i":[[0,0],[0,0],[0,-7.22],[0,-0.58]],"o":[[0,0],[0,0],[0,1.59],[0,0]]},[0.167,0.167,0.833,0.833]],[230,{"v":[[0,-19.85],[0,2.09],[0,21.88],[0,25.02]],"i":[[0,0],[0,0],[0,-6.55],[0,-0.58]],"o":[[0,0],[0,0],[0,1.44],[0,0]]},[0.167,0.167,0.833,0.833]],[260,{"v":[[0,-25.27],[0,-0.69],[0,20.39],[0,25.02]],"i":[[0,0],[0,0],[0,0],[0,0]],"o":[[0,0],[0,0],[0,0],[0,0]]},[0.167,0.167,0.833,0.833]],[293,{"v":[[0,-25.27],[0,-0.69],[0,21.64],[0,25.02]],"i":[[0,0],[0,0],[0,-7.22],[0,-0.58]],"o":[[0,0],[0,0],[0,1.59],[0,0]]},[0.4,0,0.8,1]],[326,{"v":[[-5.39,-26.81],[0,-0.69],[0,23.05],[0,25.02]],"i":[[0,0],[0,-17.63],[0,-3.42],[0,-0.58]],"o":[[0,0],[0,14.45],[0,0.75],[0,0]]},[0.4,0,0.8,1]],[374,{"v":[[-5.39,-26.81],[0,-0.69],[0,17.98],[0,25.02]],"i":[[0,0],[0,-17.63],[0,-2.42],[0,0]],"o":[[0,0],[0,14.45],[0,0.53],[0,0]]},[0.4,0,0.8,1]],[418,{"v":[[0,-25.27],[0,-2.41],[0,18.09],[0,25.02]],"i":[[0,0],[0,-4.69],[0,0],[0,0]],"o":[[0,0],[0,3.84],[0,0],[0,0]]},[0.4,0,0.8,1]],[471,{"v":[[0,-25.27],[0,-2.41],[0,23.04],[0,25.02]],"i":[[0,0],[0,-4.69],[0,-5.63],[0,0]],"o":[[0,0],[0,3.84],[0,1.24],[0,0]]},[0.4,0,0.8,1]],[500,{"v":[[0,-19.85],[0,2.09],[0,21.88],[0,25.02]],"i":[[0,0],[0,0],[0,-6.55],[0,-0.58]],"o":[[0,0],[0,0],[0,1.44],[0,0]]},[0.4,0,0.8,1]],[513,{"v":[[0,-25.27],[0,-0.69],[0,20.39],[0,25.02]],"i":[[0,0],[0,0],[0,0],[0,0]],"o":[[0,0],[0,0],[0,0],[0,0]]},null]]},"width":8.5,"cap":"butt"}
  ];

  const NS = "http://www.w3.org/2000/svg";

  // Accent color timeline, in animation frames (100 fps). Each part fades to the
  // accent over [rise start, rise end] and back over [fall start, fall end].
  //   ball: turns on its first bounce on the first "i" (it squashes against the stem
  //         at frame 66) and stays accent through the flight and the landing
  //   "t":  turns as the ball lands on it (the stem squashes at frame ~230)
  //   both go back to the original color on the ball's bounce on the "t" after the
  //   crossbar wave (squash at frame ~500), just before it jumps to the second "i"
  const TINT = {
    dot:      { up: [60, 74],   down: [490, 510] },
    tStem:    { up: [220, 240], down: [490, 510] },
    barLeft:  { up: [220, 240], down: [490, 510] },
    barRight: { up: [220, 240], down: [490, 510] },
  };
  const smooth = (a, b, f) => {
    const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const tintAmount = (id, f) => {
    const t = TINT[id];
    return t ? smooth(...t.up, f) * (1 - smooth(...t.down, f)) : 0;
  };

  // cubic-bezier easing, same curve definition as CSS
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (t) => ((ax * t + bx) * t + cx) * t;
    const dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      let t = x;
      for (let i = 0; i < 6; i++) {                // Newton steps
        const e = X(t) - x, d = dX(t);
        if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break;
        t -= e / d;
      }
      t = Math.min(1, Math.max(0, t));
      return ((ay * t + by) * t + cy) * t;
    };
  }
  const easeCache = new Map();
  const ease = (e) => {
    const k = e.join();
    if (!easeCache.has(k)) easeCache.set(k, bezier(...e));
    return easeCache.get(k);
  };

  const lerp = (a, b, t) =>
    typeof a === "number" ? a + (b - a) * t
    : Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t))
    : { v: lerp(a.v, b.v, t), i: lerp(a.i, b.i, t), o: lerp(a.o, b.o, t) };

  // Curved motion path: move at an even pace along the arc (by distance, not by
  // the curve's raw parameter), which is how the original animation travels.
  const arcCache = new WeakMap();
  function alongArc(key, a, b, to, ti, u) {
    const point = (t) => {
      const m = 1 - t;
      return [0, 1].map((i) =>
        m * m * m * a[i] + 3 * m * m * t * (a[i] + to[i]) + 3 * m * t * t * (b[i] + ti[i]) + t * t * t * b[i]);
    };
    let table = arcCache.get(key);
    if (!table) {                                   // cumulative length at 100 steps
      table = [0];
      let prev = point(0);
      for (let s = 1; s <= 100; s++) {
        const p = point(s / 100);
        table.push(table[s - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1]));
        prev = p;
      }
      arcCache.set(key, table);
    }
    const target = u * table[100];
    let s = 1;
    while (s < 100 && table[s] < target) s++;
    const seg = table[s] - table[s - 1] || 1;
    return point((s - 1 + (target - table[s - 1]) / seg) / 100);
  }

  function sample(track, f) {
    if (!track.kf) return track.v;
    const kf = track.kf;
    if (f <= kf[0][0]) return kf[0][1];
    for (let n = 0; n < kf.length - 1; n++) {
      const [t0, a, e, to, ti] = kf[n], [t1, b] = kf[n + 1];
      if (f >= t1) continue;
      if (e === "hold") return a;
      const u = e ? ease(e)((f - t0) / (t1 - t0)) : (f - t0) / (t1 - t0);
      if (to && (to[0] || to[1] || ti[0] || ti[1])) return alongArc(kf[n], a, b, to, ti, u);
      return lerp(a, b, u);
    }
    return kf[kf.length - 1][1];
  }

  // A handle that sits exactly on its point (zero length) leaves the curve's
  // direction at that end implied, and Safari on iOS then turns the square
  // (butt) end of the thick t-arms slightly wrong, so a small wedge flickers at
  // the fingertip during the wave. Giving such a handle a tiny length along the
  // direction it implies (toward the other handle) keeps the shape identical and
  // makes the end direction explicit.
  const NUDGE = 0.04;
  function pathD({ v, i, o }) {
    let d = `M${v[0][0]} ${v[0][1]}`;
    for (let k = 1; k < v.length; k++) {
      const a = v[k - 1], b = v[k];
      let c1 = [a[0] + o[k - 1][0], a[1] + o[k - 1][1]];
      let c2 = [b[0] + i[k][0], b[1] + i[k][1]];
      const zero1 = !o[k - 1][0] && !o[k - 1][1], zero2 = !i[k][0] && !i[k][1];
      if (zero1) { const t = zero2 ? b : c2; c1 = [a[0] + (t[0] - a[0]) * NUDGE, a[1] + (t[1] - a[1]) * NUDGE]; }
      if (zero2) { const t = zero1 ? a : c1; c2 = [b[0] + (t[0] - b[0]) * NUDGE, b[1] + (t[1] - b[1]) * NUDGE]; }
      d += `C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`;
    }
    return d;
  }

  class AnimationsWord extends HTMLElement {
    connectedCallback() {
      if (this.svg) return;
      this.style.display ||= "block";
      const svg = (this.svg = document.createElementNS(NS, "svg"));
      svg.setAttribute("viewBox", VIEWBOX);
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", this.getAttribute("label") || "animations");
      svg.style.cssText = "display:block;width:100%;height:auto;overflow:visible";
      const g = document.createElementNS(NS, "g");
      g.setAttribute("transform", `translate(${ORIGIN[0]} ${ORIGIN[1]})`);
      g.setAttribute("fill", "currentColor");
      const letters = document.createElementNS(NS, "path");
      letters.setAttribute("d", GLYPHS);
      g.append(letters);

      const make = (p) => {
        let el;
        if (p.kind === "rect") el = document.createElementNS(NS, "rect");
        if (p.kind === "ellipse") el = document.createElementNS(NS, "ellipse");
        if (p.kind === "stroke") {
          el = document.createElementNS(NS, "path");
          el.setAttribute("fill", "none");
          el.setAttribute("stroke", "currentColor");
          el.setAttribute("stroke-width", p.width);
          el.setAttribute("stroke-linecap", p.cap);
        }
        return el;
      };
      // Each part is [base, accentCopy?]. The accent copy sits on top of the base
      // and fades in, so the color change needs no color math.
      this.nodes = PARTS.map((p) => {
        const els = [make(p)];
        if (TINT[p.id]) {
          const acc = make(p);
          acc.style.color = "var(--animations-accent, #72625d)";
          acc.style.opacity = 0;
          els.push(acc);
        }
        g.append(...els);
        return els;
      });
      svg.append(g);
      this.append(svg);

      this.render(0);
      this.frame = undefined;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Optional `delay` attribute (ms): hold the first frame before the loop starts
      this.start = performance.now() + (parseFloat(this.getAttribute("delay")) || 0);
      const loop = (now) => {
        this.raf = requestAnimationFrame(loop);
        if (this.visible === false || now < this.start) return;
        this.render((((now - this.start) / 1000) * FPS) % FRAMES);
      };
      this.raf = requestAnimationFrame(loop);
      this.io = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting));
      this.io.observe(this);
    }

    disconnectedCallback() {
      cancelAnimationFrame(this.raf);
      this.io?.disconnect();
    }

    // Read by the hero face, which follows the ball: the current loop frame (100 fps,
    // undefined until the loop starts) and the ball's centre on screen.
    ballPoint() {
      const r = this.nodes[2][0].getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    render(f) {
      this.frame = f;
      PARTS.forEach((p, n) => {
        const [x, y] = sample(p.pos, f);
        const size = p.size && sample(p.size, f);
        const d = p.kind === "stroke" && pathD(sample(p.path, f));
        for (const el of this.nodes[n]) {
          if (p.kind === "rect") {
            el.setAttribute("x", x - size[0] / 2);
            el.setAttribute("y", y - size[1] / 2);
            el.setAttribute("width", size[0]);
            el.setAttribute("height", size[1]);
          } else if (p.kind === "ellipse") {
            el.setAttribute("rx", size[0] / 2);
            el.setAttribute("ry", size[1] / 2);
            el.setAttribute("transform", `translate(${x} ${y}) rotate(${p.rot ? sample(p.rot, f) : 0})`);
          } else {
            el.setAttribute("d", d);
            el.setAttribute("transform", `translate(${x} ${y})`);
          }
        }
        const [base, acc] = this.nodes[n];
        if (acc) {
          const m = tintAmount(p.id, f);
          acc.style.opacity = m;
          base.style.opacity = m > 0.999 ? 0 : 1;   // fully accent: drop the base so no dark edge shows
        }
      });
    }
  }

  if (!customElements.get("animations-word")) customElements.define("animations-word", AnimationsWord);
})();
