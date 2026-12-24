/** Shared paddle and ball artwork, referenced by id from the other SVGs. */
export default function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <linearGradient id="wood" x1="0" x2="1">
          <stop stopColor="#e9bd80" />
          <stop offset="1" stopColor="#c98f4e" />
        </linearGradient>
        <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff" stopOpacity=".26" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopOpacity=".2" />
        </linearGradient>
        <radialGradient id="ballg" cx=".36" cy=".32" r=".75">
          <stop stopColor="#ffc27a" />
          <stop offset=".55" stopColor="#ff9330" />
          <stop offset="1" stopColor="#e66f0c" />
        </radialGradient>
        <path id="blade" d="M100 6C160 6 194 52 194 108C194 158 162 184 130 200Q120 206 120 220V306Q120 316 110 316H90Q80 316 80 306V220Q80 206 70 200C38 184 6 158 6 108C6 52 40 6 100 6Z" />
        <path id="rub" d="M100 11C157 11 189 54 189 108C189 143 174 166 152 181H48C26 166 11 143 11 108C11 54 43 11 100 11Z" />
        <symbol id="pad" viewBox="0 0 200 320">
          <use href="#blade" fill="url(#wood)" />
          <use href="#rub" fill="currentColor" />
          <use href="#rub" fill="url(#sheen)" />
          <path d="M48 181H152" stroke="#fff" strokeWidth="5" />
          <path d="M80 226H120V306Q120 316 110 316H90Q80 316 80 306Z" fill="#8a5527" />
          <path d="M93 226V316M107 226V316" stroke="#f0cf9c" strokeWidth="4" />
          <circle cx="100" cy="246" r="7" fill="#fff" />
        </symbol>
      </defs>
    </svg>
  );
}
