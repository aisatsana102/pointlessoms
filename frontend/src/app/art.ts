import { Component, Input } from "@angular/core";
@Component({
  selector: "product-art",
  template: ` <svg
    viewBox="0 0 500 350"
    [style.--body]="clay ? '#ba5839' : '#303031'"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="metal" x2=".8" y2="1">
        <stop stop-color="#666" />
        <stop offset=".45" stop-color="var(--body)" />
        <stop offset="1" stop-color="#131313" />
      </linearGradient>
      <radialGradient id="cone">
        <stop stop-color="#111" />
        <stop offset=".72" stop-color="#494849" />
        <stop offset=".83" stop-color="#161616" />
        <stop offset=".94" stop-color="#363636" />
        <stop offset="1" stop-color="#101010" />
      </radialGradient>
      <pattern id="mesh" width="5" height="5" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.6" fill="#101010" />
      </pattern>
      <filter id="blur"><feGaussianBlur stdDeviation="9" /></filter>
    </defs>
    <ellipse
      cx="250"
      cy="301"
      rx="190"
      ry="15"
      opacity=".26"
      filter="url(#blur)"
    />
    @switch (id) {
      @case (1) {
        @for (x of [0, 1]; track x) {
          <g
            [attr.transform]="
              x ? 'translate(266 56) skewY(-4)' : 'translate(78 32) skewY(4)'
            "
          >
            <path d="M0 0l44 -14h165l-44 14Z" fill="#666" />
            <path d="M165 0l44 -14v242l-44 16Z" fill="#191919" />
            <rect width="166" height="245" rx="5" fill="url(#metal)" />
            <rect
              x="4"
              y="4"
              width="158"
              height="237"
              rx="4"
              fill="var(--body)"
            />
            <circle cx="83" cy="54" r="37" fill="url(#cone)" />
            <circle cx="83" cy="54" r="14" fill="#ed713e" />
            <circle cx="83" cy="54" r="11" fill="url(#metal)" />
            <circle cx="83" cy="157" r="65" fill="url(#cone)" />
            <circle cx="83" cy="157" r="26" fill="url(#metal)" />
            <path d="M74 232h18" stroke="#eee" stroke-width="3" />
            <circle cx="145" cy="232" r="2" fill="coral" />
          </g>
        }
      }
      @case (2) {
        <g transform="rotate(18 250 175)">
          <path
            d="M135 211V150a115 115 0 01230 0v61"
            fill="none"
            stroke="url(#metal)"
            stroke-width="29"
          />
          @for (x of [1, -1]; track x) {
            <g [attr.transform]="x === 1 ? '' : 'translate(500) scale(-1 1)'">
              <rect x="126" y="143" width="18" height="80" fill="#999" />
              <g transform="rotate(-14 150 235)">
                <rect
                  x="150"
                  y="160"
                  width="66"
                  height="145"
                  rx="32"
                  fill="url(#metal)"
                />
                <rect
                  x="105"
                  y="165"
                  width="65"
                  height="135"
                  rx="32"
                  fill="var(--body)"
                  stroke="#111"
                  stroke-width="4"
                />
                <path d="M120 205v24" stroke="coral" stroke-width="5" />
              </g>
            </g>
          }
        </g>
      }
      @case (3) {
        <g transform="translate(41 88) skewY(-6)">
          <rect width="415" height="228" rx="12" fill="#151515" />
          <rect width="415" height="204" rx="12" fill="var(--body)" />
          <ellipse
            cx="169"
            cy="102"
            rx="145"
            ry="96"
            fill="#111"
            stroke="#aaa"
            stroke-width="4"
          />
          @for (r of [60, 72, 85, 100, 113, 126, 133]; track r) {
            <ellipse
              cx="169"
              cy="102"
              [attr.rx]="r"
              [attr.ry]="r * 0.65"
              fill="none"
              stroke="#333"
            />
          }
          <ellipse cx="169" cy="102" rx="45" ry="30" fill="#ef7643" />
          <circle cx="169" cy="102" r="5" />
          <circle cx="364" cy="40" r="24" fill="#121212" />
          <path
            d="M364 30v90l-72 45"
            stroke="silver"
            stroke-width="9"
            fill="none"
          />
          <circle cx="379" cy="175" r="10" fill="coral" />
        </g>
      }
      @default {
        <rect
          x="128"
          y="46"
          width="244"
          height="255"
          rx="60"
          fill="url(#metal)"
        />
        <rect
          x="132"
          y="52"
          width="236"
          height="244"
          rx="58"
          fill="url(#mesh)"
        />
        <rect x="224" y="152" width="52" height="46" rx="6" fill="coral" />
        <path d="M239 175h22" stroke="white" stroke-width="5" />
      }
    }
  </svg>`,
})
export class Art {
  @Input() id = 1;
  @Input() clay = false;
}
