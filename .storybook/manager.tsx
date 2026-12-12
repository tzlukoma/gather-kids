import React from 'react';
import { addons, types, useArgs, useParameter } from 'storybook/manager-api';

const ADDON_ID = 'gatherkids/feature-flag-toolbar';
const TOOL_ID = `${ADDON_ID}/tool`;

interface FeatureFlagParameter {
  key: string;
  offLabel?: string;
  onLabel?: string;
}

function FeatureFlagTool() {
  const flag = useParameter<FeatureFlagParameter | null>('featureFlag', null);
  const [args, updateArgs] = useArgs();

  if (!flag?.key) return null;

  const isOn = Boolean(args?.[flag.key]);
  const offLabel = flag.offLabel ?? 'Legacy';
  const onLabel = flag.onLabel ?? 'GatherSystem';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={`Toggle feature flag ${flag.key}`}
      title={`Feature flag ${flag.key}: click to switch between ${offLabel} (OFF) and ${onLabel} (ON)`}
      onClick={() => updateArgs?.({ [flag.key]: !isOn })}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        height: '28px',
        padding: '0 10px',
        margin: '0 4px',
        borderRadius: '9999px',
        border: isOn ? '1px solid #019092' : '1px solid rgba(100, 116, 139, 0.4)',
        background: isOn ? 'rgba(1, 144, 146, 0.14)' : 'rgba(100, 116, 139, 0.10)',
        color: isOn ? '#016d6f' : 'inherit',
        fontSize: '12px',
        fontWeight: 600,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '9999px',
          background: isOn ? '#019092' : '#94a3b8',
        }}
      />
      <span>{flag.key}</span>
      <span style={{ opacity: 0.85, fontFamily: 'inherit' }}>
        {isOn ? `ON · ${onLabel}` : `OFF · ${offLabel}`}
      </span>
    </button>
  );
}

addons.register(ADDON_ID, () => {
  addons.add(TOOL_ID, {
    type: types.TOOL,
    title: 'Feature flag',
    match: ({ viewMode }) => viewMode === 'story' || viewMode === 'docs',
    render: () => <FeatureFlagTool />,
  });
});
