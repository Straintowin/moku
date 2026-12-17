export const lamps = [
  {
    slug: "shoji",
    name: "Shoji",
    photo: "lamp",
    alt: "Светильник Shoji с тонкой деревянной решёткой",
    description: "В японском доме перегородки сёдзи рассеивают дневной свет. В светильнике Shoji этот эффект повторяет тонкая решётка. Её линии делят свет на прямоугольники разной высоты.",
  },
  {
    slug: "yuhi",
    name: "Yuhi",
    photo: "yuhi-transparent",
    alt: "Напольный светильник Yuhi с вытянутым абажуром",
    description: "Напольный светильник с вытянутым силуэтом. Тонкие горизонтальные линии повторяют плавный изгиб абажура.",
  },
] as const;

export type Lamp = typeof lamps[number];
