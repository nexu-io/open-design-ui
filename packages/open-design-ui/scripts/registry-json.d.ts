declare module "open-design-ui/registry.json" {
  interface RegistryEntry {
    name: string;
    title: string;
  }
  const registry: {
    items: readonly RegistryEntry[];
  };
  export default registry;
}
