# Webpack consumer resolution

The earlier failure resolving `../../src/index.ts` came from the consumer fixture living inside
the library repository, not from the packed package. The installed tarball contains `dist/` and
does not contain `src/`.

Webpack 5.109 and later enable built-in TypeScript support in automatic mode when no TypeScript
loader is configured. With that support enabled, Webpack also discovers `tsconfig.json` and
applies its `paths` aliases. From this nested consumer it finds the repository's root config,
where `@nevergear/spatial-core` aliases to `./src/index.ts`.

The fixture now sets `resolve.tsconfig: false` so the package import must resolve through the
installed tarball's `exports` map. This diagnosis is based on Webpack 5.113.0's local defaults and
the repository config. `./build-consumer.sh` was rerun with Webpack 5.113.0 and passed; the output
contained both worker assets.
