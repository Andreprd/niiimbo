// Gera um pacote pequeno por Lambda em dist/<nome>/index.mjs.
// O AWS SDK v3 já vem no runtime Node.js da Lambda, então fica de fora do pacote.
import { build } from "esbuild";

const functions = ["questions", "attempts"];

await Promise.all(
  functions.map((name) =>
    build({
      entryPoints: [`src/handlers/${name}.ts`],
      outfile: `dist/${name}/index.mjs`,
      bundle: true,
      platform: "node",
      target: "node22",
      format: "esm",
      minify: true,
      sourcemap: false,
      external: ["@aws-sdk/*"],
      legalComments: "none",
    }),
  ),
);
console.log(`build ok: ${functions.join(", ")}`);
