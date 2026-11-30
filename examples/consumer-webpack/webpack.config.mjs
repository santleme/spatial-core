export default {
  mode: "production",
  entry: "./src/main.js",
  // Webpack 5.109+ auto-loads tsconfig path aliases when its TypeScript support is enabled.
  // This consumer lives inside the library repo, whose alias points the package name at src/.
  // Disable that repo-only alias so this check exercises the installed tarball.
  resolve: { tsconfig: false },
  output: { filename: "bundle.js" },
};
