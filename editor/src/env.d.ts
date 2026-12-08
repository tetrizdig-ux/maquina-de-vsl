// import.meta.webpackContext (Rspack): usado em src/vsl/index.ts pra achar as VSLs sozinho.
interface ImportMeta {
  webpackContext(dir: string, opcoes: { recursive?: boolean; regExp?: RegExp }): { keys(): string[]; (id: string): Record<string, unknown> };
}
