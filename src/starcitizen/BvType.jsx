// A heading set in BlightVeil's logo type (bvLetters.js): `type` is what setType() returned, drawn as one path per tone
// in the org's mint and crimson. It's a picture of the words, so whoever uses it gives the words to screen readers.
const TONES = { mint: 'var(--sc-bv-mint)', red: 'var(--sc-bv-red)' };

export default function BvType({ type, className }) {
  return (
    <svg className={className} viewBox={type.viewBox} aria-hidden="true">
      {Object.entries(type.paths).map(([tone, d]) => (
        <path key={tone} d={d} fill={TONES[tone]} fillRule="evenodd" />
      ))}
    </svg>
  );
}
