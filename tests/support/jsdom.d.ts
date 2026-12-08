// jsdom já é devDependency (ambiente do Vitest), sem @types. Só o que prerender.spec.ts usa.
declare module 'jsdom' {
  export class JSDOM {
    constructor(html: string)
    window: Window & typeof globalThis
  }
}
