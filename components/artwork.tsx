type PropertyType = "Studio" | "1 Bedroom Apartment" | "2 bedroom Apartment";

function hashSeed(value: string) {
  return value
    .split("")
    .reduce(
      (total, character) => (total * 31 + character.charCodeAt(0)) % 997,
      11,
    );
}

function windowRows(
  seed: number,
  columns: number,
  rows: number,
  startX: number,
  startY: number,
  gapX: number,
  gapY: number,
) {
  return Array.from({ length: columns * rows }, (_, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const lit = (seed + index * 13) % 5 !== 0;

    return (
      <rect
        key={`${startX}-${startY}-${index}`}
        x={startX + column * gapX}
        y={startY + row * gapY}
        width="7"
        height="5"
        rx="1"
        fill={lit ? "#FAF8F4" : "#3F6B57"}
        opacity={lit ? 0.82 : 0.65}
      />
    );
  });
}

export function SkylineArtwork() {
  const buildings = [
    { x: 8, width: 58, height: 78 },
    { x: 76, width: 42, height: 130 },
    { x: 130, width: 76, height: 96 },
    { x: 220, width: 45, height: 158 },
    { x: 278, width: 82, height: 112 },
    { x: 374, width: 48, height: 142 },
    { x: 436, width: 78, height: 91 },
    { x: 528, width: 46, height: 126 },
    { x: 586, width: 104, height: 102 },
  ];

  return (
    <svg
      viewBox="0 0 720 260"
      className="h-auto w-full"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="720" height="260" fill="#FAF8F4" />
      <path d="M0 222h720v38H0z" fill="#E8E3D9" />
      {buildings.map((building, index) => {
        const top = 222 - building.height;

        return (
          <g key={building.x}>
            <path
              d={`M${building.x} 222V${top}h${building.width}v222z`}
              fill={index % 3 === 0 ? "#3F6B57" : "#16202B"}
              opacity={index % 3 === 0 ? 0.9 : 1}
            />
            <path
              d={`M${building.x - 3} ${top + 9}h${building.width + 6}`}
              stroke="#AD8A4E"
              strokeWidth="3"
            />
            {windowRows(
              index * 17 + building.height,
              3,
              Math.max(2, Math.floor(building.height / 42)),
              building.x + 11,
              top + 22,
              Math.max(13, (building.width - 20) / 2),
              23,
            )}
          </g>
        );
      })}
      <path d="M331 64l18-48 18 48h-10v158h-16V64z" fill="#AD8A4E" />
      <path d="M340 16h18L349 0z" fill="#AD8A4E" />
      <path d="M0 222h720" stroke="#AD8A4E" strokeWidth="2" />
      <path
        d="M34 222c8-31 18-48 29-48s21 17 29 48zm-18 0c7-20 15-32 24-32s17 12 24 32z"
        fill="#3F6B57"
      />
      <path d="M634 222c7-26 16-40 26-40s19 14 26 40z" fill="#3F6B57" />
      <g fill="#16202B" opacity=".25">
        <circle cx="102" cy="238" r="3" />
        <circle cx="116" cy="238" r="3" />
        <circle cx="129" cy="238" r="3" />
        <circle cx="500" cy="240" r="3" />
        <circle cx="514" cy="240" r="3" />
      </g>
    </svg>
  );
}

export function PropertyArtwork({
  id,
  type,
}: {
  id: string;
  type: PropertyType;
}) {
  const seed = hashSeed(id);
  const isStudio = type === "Studio";
  const isTwoBedroom = type === "2 bedroom Apartment";
  const tower = seed % 3 !== 0;
  const mainX = tower ? 92 + (seed % 22) : 52 + (seed % 18);
  const mainWidth = tower ? 128 + (seed % 34) : 196 + (seed % 28);
  const mainHeight = tower ? 54 + (seed % 34) : 42 + (seed % 22);
  const sideWidth = isTwoBedroom ? 64 + (seed % 22) : 42 + (seed % 16);
  const sideHeight = tower ? 48 + (seed % 25) : 32 + (seed % 18);
  const mainTop = 118 - mainHeight;
  const sideTop = 118 - sideHeight;
  const columns = isStudio ? 4 : isTwoBedroom ? 5 : 4;
  const rows = isStudio ? 2 : isTwoBedroom ? 3 : 3;

  return (
    <svg
      viewBox="0 0 320 145"
      className="h-auto w-full"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="320" height="145" fill="#FAF8F4" />
      <path d="M0 118h320v27H0z" fill="#E8E3D9" />
      <path d={`M${mainX} 118V${mainTop}h${mainWidth}v118z`} fill="#16202B" />
      <path
        d={`M${mainX + 7} ${mainTop + 10}h${mainWidth - 14}`}
        stroke="#AD8A4E"
        strokeWidth="4"
      />
      <path
        d={`M${mainX + 10} ${mainTop + 18}h${mainWidth - 20}`}
        stroke="#3F6B57"
        strokeWidth="3"
        opacity=".9"
      />
      {windowRows(
        seed,
        columns,
        rows,
        mainX + 17,
        mainTop + 30,
        Math.max(20, (mainWidth - 35) / columns),
        19,
      )}
      <path
        d={`M${mainX + 5} ${mainTop + 27}h${mainWidth - 10}`}
        stroke="#E8E3D9"
        strokeWidth="1.5"
        opacity=".55"
      />
      <path
        d={`M${mainX + 5} ${mainTop + 52}h${mainWidth - 10}`}
        stroke="#E8E3D9"
        strokeWidth="1.5"
        opacity=".55"
      />
      <path
        d={`M${mainX + 5} ${mainTop + 77}h${mainWidth - 10}`}
        stroke="#E8E3D9"
        strokeWidth="1.5"
        opacity=".55"
      />
      <path
        d={`M${mainX + mainWidth - 12} ${mainTop - 5}h4v5h-4z`}
        fill="#AD8A4E"
      />
      <path
        d={`M${mainX + mainWidth - 10} ${mainTop - 14}l-2 9h4z`}
        fill="#AD8A4E"
      />
      <path
        d={`M${mainX - sideWidth + 8} 118V${sideTop}h${sideWidth}v118z`}
        fill="#3F6B57"
        opacity=".9"
      />
      <path
        d={`M${mainX - sideWidth + 15} ${sideTop + 10}h${sideWidth - 14}`}
        stroke="#AD8A4E"
        strokeWidth="3"
      />
      {windowRows(
        seed + 37,
        2,
        Math.max(2, Math.floor(sideHeight / 20)),
        mainX - sideWidth + 20,
        sideTop + 20,
        Math.max(18, sideWidth / 2 - 4),
        17,
      )}
      <path
        d={`M${mainX + mainWidth} 118V${118 - Math.max(28, sideHeight - 10)}h${sideWidth - 8}v${Math.max(28, sideHeight - 10)}z`}
        fill="#16202B"
        opacity=".8"
      />
      <path
        d={`M${mainX + mainWidth + 8} ${118 - Math.max(28, sideHeight - 10) + 10}h${sideWidth - 24}`}
        stroke="#AD8A4E"
        strokeWidth="3"
      />
      <path d="M0 118h320" stroke="#AD8A4E" strokeWidth="2" />
      <path
        d={`M${24 + (seed % 18)} 118c6-20 13-31 21-31s15 11 21 31z`}
        fill="#3F6B57"
      />
      <path
        d={`M${266 - (seed % 20)} 118c5-17 11-27 18-27s13 10 18 27z`}
        fill="#3F6B57"
      />
      <path
        d="M24 124h34M259 124h35"
        stroke="#16202B"
        strokeWidth="2"
        opacity=".35"
      />
    </svg>
  );
}
