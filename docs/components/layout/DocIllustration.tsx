import React from 'react';
import styles from './DocIllustration.module.scss';

const colors = {
  line: 'var(--home-line)',
  surface: 'var(--home-surface)',
  canvas: 'var(--docs-canvas)',
  title: 'var(--home-title)',
  body: 'var(--home-body)',
  accent: 'var(--home-accent)',
  accentSoft: 'color-mix(in srgb, var(--home-accent) 14%, var(--home-surface))'
};

function Composition() {
  return <svg viewBox="0 0 720 220" role="img" aria-label="Component composition flow"><rect width="720" height="220" fill={colors.canvas}/><g fill={colors.surface} stroke={colors.line}><rect x="34" y="52" width="170" height="116" rx="12"/><rect x="275" y="52" width="170" height="116" rx="12"/><rect x="516" y="52" width="170" height="116" rx="12"/></g><g fill={colors.accentSoft} stroke={colors.accent}><rect x="58" y="82" width="122" height="38" rx="8"/><rect x="299" y="82" width="122" height="38" rx="8"/><rect x="540" y="82" width="122" height="38" rx="8"/></g><g fill={colors.title} fontFamily="ui-monospace, monospace" fontSize="13" textAnchor="middle"><text x="119" y="74">props</text><text x="360" y="74">component</text><text x="601" y="74">DOM element</text><text x="119" y="105">Button</text><text x="360" y="105">as="a"</text><text x="601" y="105">&lt;a&gt;</text></g><g stroke={colors.accent} strokeWidth="2" fill="none" strokeLinecap="round"><path d="M210 110h50l-8-6m8 6-8 6"/><path d="M451 110h50l-8-6m8 6-8 6"/></g><g fill={colors.body} fontFamily="system-ui, sans-serif" fontSize="12" textAnchor="middle"><text x="119" y="146">public API</text><text x="360" y="146">composition layer</text><text x="601" y="146">rendered output</text></g></svg>;
}

function Accessibility() {
  return <svg viewBox="0 0 720 220" role="img" aria-label="Accessible interface landmarks"><rect width="720" height="220" fill={colors.canvas}/><rect x="64" y="35" width="592" height="150" rx="12" fill={colors.surface} stroke={colors.line}/><rect x="64" y="35" width="592" height="34" rx="12" fill={colors.accentSoft} stroke={colors.line}/><rect x="86" y="48" width="92" height="8" rx="4" fill={colors.accent}/><rect x="86" y="86" width="112" height="78" rx="8" fill={colors.canvas} stroke={colors.line}/><rect x="220" y="86" width="414" height="34" rx="7" fill={colors.canvas} stroke={colors.accent} strokeWidth="2"/><rect x="220" y="132" width="210" height="10" rx="5" fill={colors.line}/><rect x="220" y="150" width="280" height="10" rx="5" fill={colors.line}/><circle cx="620" cy="103" r="12" fill={colors.accent}/><g fill={colors.title} fontFamily="ui-monospace, monospace" fontSize="12"><text x="88" y="103">nav</text><text x="236" y="108">focus-visible</text><text x="236" y="179">semantic landmarks + keyboard flow</text></g></svg>;
}

function Performance() {
  return <svg viewBox="0 0 720 220" role="img" aria-label="Virtualized list performance"><rect width="720" height="220" fill={colors.canvas}/><rect x="48" y="34" width="260" height="152" rx="12" fill={colors.surface} stroke={colors.line}/><rect x="412" y="34" width="260" height="152" rx="12" fill={colors.surface} stroke={colors.line}/><g fill={colors.line}><rect x="72" y="65" width="212" height="14" rx="7"/><rect x="72" y="91" width="172" height="14" rx="7"/><rect x="72" y="117" width="190" height="14" rx="7"/><rect x="72" y="143" width="146" height="14" rx="7"/></g><rect x="436" y="65" width="212" height="68" rx="8" fill={colors.accentSoft} stroke={colors.accent}/><g fill={colors.accent}><rect x="456" y="80" width="172" height="9" rx="4"/><rect x="456" y="99" width="120" height="9" rx="4"/><rect x="456" y="118" width="148" height="9" rx="4"/></g><path d="M326 110h64l-10-7m10 7-10 7" stroke={colors.accent} strokeWidth="2" fill="none" strokeLinecap="round"/><g fill={colors.title} fontFamily="ui-monospace, monospace" fontSize="12" textAnchor="middle"><text x="178" y="52">render everything</text><text x="542" y="52">render viewport</text><text x="542" y="163">virtualized=true</text></g></svg>;
}

function Rtl() {
  return <svg viewBox="0 0 720 220" role="img" aria-label="Left to right and right to left layouts"><rect width="720" height="220" fill={colors.canvas}/><g fill={colors.surface} stroke={colors.line}><rect x="34" y="42" width="300" height="136" rx="12"/><rect x="386" y="42" width="300" height="136" rx="12"/></g><g fill={colors.accentSoft} stroke={colors.accent}><rect x="56" y="68" width="74" height="84" rx="8"/><rect x="590" y="68" width="74" height="84" rx="8"/></g><g fill={colors.line}><rect x="152" y="74" width="148" height="10" rx="5"/><rect x="152" y="96" width="108" height="10" rx="5"/><rect x="420" y="74" width="148" height="10" rx="5"/><rect x="460" y="96" width="108" height="10" rx="5"/></g><g fill={colors.title} fontFamily="ui-monospace, monospace" fontSize="12" textAnchor="middle"><text x="184" y="164">dir="ltr"</text><text x="536" y="164">dir="rtl"</text></g><path d="M350 108h20" stroke={colors.accent} strokeWidth="2"/><path d="m355 102-6 6 6 6m10-12 6 6-6 6" stroke={colors.accent} strokeWidth="2" fill="none"/></svg>;
}

function Theme() {
  return <svg viewBox="0 0 720 220" role="img" aria-label="Theme tokens flowing into components"><rect width="720" height="220" fill={colors.canvas}/><g fill={colors.surface} stroke={colors.line}><rect x="38" y="52" width="190" height="116" rx="12"/><rect x="490" y="52" width="190" height="116" rx="12"/></g><rect x="68" y="82" width="130" height="14" rx="7" fill={colors.accent}/><rect x="68" y="110" width="104" height="10" rx="5" fill={colors.line}/><rect x="68" y="132" width="118" height="10" rx="5" fill={colors.line}/><rect x="520" y="82" width="130" height="38" rx="8" fill={colors.accent}/><rect x="520" y="132" width="92" height="10" rx="5" fill={colors.line}/><path d="M258 110h200l-10-7m10 7-10 7" stroke={colors.accent} strokeWidth="2" fill="none" strokeLinecap="round"/><g fill={colors.title} fontFamily="ui-monospace, monospace" fontSize="12" textAnchor="middle"><text x="133" y="70">CSS variables</text><text x="585" y="70">components</text><text x="360" y="99">theme provider</text></g></svg>;
}

const wrap = (content: React.ReactNode) => <div className={styles.illustration}>{content}</div>;
export function CompositionIllustration() { return wrap(<Composition />); }
export function AccessibilityIllustration() { return wrap(<Accessibility />); }
export function PerformanceIllustration() { return wrap(<Performance />); }
export function RtlIllustration() { return wrap(<Rtl />); }
export function ThemeIllustration() { return wrap(<Theme />); }
