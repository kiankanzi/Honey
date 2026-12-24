/**
 * Honey is graded by colour on the Pfund scale, measured in millimetres.
 * The bands below are the USDA colour classes; the swatches are our own approximations.
 */
export const PFUND_MAX = 130;

export const grades = [
  { name: "Water white", upTo: 8, swatch: "#f7ecc4" },
  { name: "Extra white", upTo: 17, swatch: "#f4e09a" },
  { name: "White", upTo: 34, swatch: "#efca67" },
  { name: "Extra light amber", upTo: 50, swatch: "#e6ae3e" },
  { name: "Light amber", upTo: 85, swatch: "#d18a20" },
  { name: "Amber", upTo: 114, swatch: "#a5531b" },
  { name: "Dark amber", upTo: PFUND_MAX, swatch: "#562512" },
] as const;

export const gradeFor = (mm: number) =>
  grades.find((g) => mm <= g.upTo) ?? grades[grades.length - 1];

export const scalePosition = (mm: number) =>
  Math.min(100, Math.max(0, (mm / PFUND_MAX) * 100));

/** Hard-edged bands, each as wide as the range it covers. */
export const scaleGradient = `linear-gradient(to right, ${grades
  .map((g, i) => {
    const from = i === 0 ? 0 : grades[i - 1].upTo;
    return `${g.swatch} ${scalePosition(from)}% ${scalePosition(g.upTo)}%`;
  })
  .join(", ")})`;
