declare interface ImportMeta {
  glob: (
    pattern: string,
    options?: { eager?: boolean; as?: string }
  ) => Record<string, any>;
}
