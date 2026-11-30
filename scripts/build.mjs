import { build } from "esbuild";
import { cp, mkdir, rm, copyFile } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await build({
  entryPoints: ["src/hero.jsx", "src/spiral.jsx"],
  bundle: true,
  minify: true,
  format: "esm",
  jsx: "automatic",
  target: ["es2020"],
  outdir: "dist",
  splitting: true,
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "linked",
});
for (const file of ["index.html", "styles.css", "script.js", "motion.js"]) {
  await copyFile(file, `dist/${file}`);
}
await cp("assets", "dist/assets", { recursive: true });
await copyFile(
  "src/components/REACT-BITS-LICENSE.md",
  "dist/REACT-BITS-LICENSE.txt",
);
try {
  await copyFile("supabase-config.js", "dist/supabase-config.js");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
