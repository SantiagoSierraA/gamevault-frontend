// Conventional Commits con los tipos admitidos por el enunciado del Taller 2.
// Formato: tipo(alcance opcional): descripcion
const config = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore"],
    ],
    // Las descripciones van en espanol y pueden empezar con mayuscula o nombre propio.
    "subject-case": [0],
    "header-max-length": [2, "always", 100],
  },
};

export default config;
