import React from 'react';
import { AbsoluteFill } from 'remotion';
export const Placeholder: React.FC<{ label: string }> = ({ label }) => (
  <AbsoluteFill style={{ background: '#111', color: '#888', fontSize: 80, alignItems: 'center', justifyContent: 'center' }}>{label}</AbsoluteFill>
);
