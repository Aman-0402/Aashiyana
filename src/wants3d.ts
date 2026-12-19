/** Whether the browser can draw the 3D views at all. It does not open a test context, which costs a quarter of a second. */
export const can3D = () => typeof WebGL2RenderingContext !== "undefined";

/** Whether this visitor gets the 3D town without asking: a roomy screen, WebGL 2 and no reduced-motion setting. */
export const wants3D = () =>
  can3D() && matchMedia("(min-width: 760px)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
