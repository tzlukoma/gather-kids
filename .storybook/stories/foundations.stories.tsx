import type { Meta, StoryObj } from '@storybook/nextjs-vite';

const meta = { title: 'Foundations/Tokens', parameters: { layout: 'padded' } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Color: Story = { render: () => <div className="space-y-4">
  <h1 className="text-headline-22">Teal + marigold · today</h1>
  <p>Rule A: teal for guardian/admin primary actions; marigold for door-staff actions only.</p>
  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
    {['bg-brand-teal', 'bg-brand-yellow', 'bg-brand-aqua', 'bg-brand-orange', 'bg-background', 'bg-foreground'].map(token =>
      <div key={token}><div className={`${token} h-16 rounded-md border`} /><code>{token}</code></div>)}
  </div>
</div> };
export const Typography: Story = { render: () => <div className="space-y-4">
  <p className="text-display-28">Work Sans · Display 28</p>
  <p className="text-headline-22">Headline 22</p><p className="text-title-18">Title 18</p>
  <p className="text-body-14">Body 14 · interface text</p>
  <p className="text-scripture-18">Merriweather · scripture passages</p>
  <p className="text-mono-12">Mono 12 · system fallback, matching the app</p>
</div> };
export const SpacingAndDensity: Story = { render: () => <div className="space-y-4">
  <div className="rounded-md border p-2"><h2 className="text-title-16">Compact · staff door / Bible Bee admin</h2><p className="text-body-14">Synthetic list row with p-2 spacing.</p></div>
  <div className="rounded-md border p-4"><h2 className="text-title-16">Comfy · guardian / household mobile</h2><p className="text-body-15">Synthetic list row with p-4 spacing.</p></div>
  <p>Choose density for the surface, following docs/DESIGN_TOKENS.md.</p>
</div> };
export const RadiusAndElevation: Story = { render: () => <div className="grid gap-6 p-4 sm:grid-cols-2">
  {['shadow-card', 'shadow-raised', 'shadow-dock', 'shadow-rail'].map(shadow =>
    <div key={shadow} className={`${shadow} rounded-lg bg-background p-4`}><code>{shadow} · rounded-lg</code></div>)}
</div> };
