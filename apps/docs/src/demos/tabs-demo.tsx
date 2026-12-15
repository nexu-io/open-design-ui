import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTrigger,
} from 'open-design-ui/tabs';

export function TabsDemo() {
  return (
    <Tabs defaultValue="overview" variant="line" className="w-full max-w-md">
      <TabsList aria-label="Workspace views">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="tokens">Tokens</TabsTrigger>
        <TabsTrigger value="usage">Usage</TabsTrigger>
        <TabsTrigger value="archive" disabled>
          Archive
        </TabsTrigger>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="overview">
        Review project components, status, and recent changes.
      </TabsPanel>
      <TabsPanel value="tokens">
        Inspect semantic color, spacing, and typography tokens.
      </TabsPanel>
      <TabsPanel value="usage">
        Follow keyboard navigation and composition guidelines.
      </TabsPanel>
      <TabsPanel value="archive">Archived items are unavailable.</TabsPanel>
    </Tabs>
  );
}
