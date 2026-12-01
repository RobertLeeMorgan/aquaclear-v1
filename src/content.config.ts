import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const iconEnumSchema = z.enum([
  "leaf",
  "gauge",
  "wrench",
  "cpu",
  "link",
  "shield",
  "waves",
  "truck",
  "zap",
  "cog",
  "fuel",
  "settings",
  "hardHat",
  "scissors",
  "package",
  "pickaxe",
  "anchor",
  "sprout",
  "layers",
  "map",
  "ship",
  "check",
  "badgeCheck",
  "tractor",
  "crown",
  "shipWheel",
  "bird",
  "building2",
  "fish",
  "treePine",
  "trees",
  "flag",
  "shovel",
  "recycle",
  "trophy",
  "move",
  "forklift",
  "medal",
  "wavesLadder",
  "landmark",
  "landPlot",
  "shieldCheck",
  "merge",
  "chevronsUp",
  "compass",
  "mountain",
  "users",
  "castle",
]);

const responsiveProfileSchema = z.enum([
  "large",
  "medium",
  "small",
  "thumbnail",
]);

const serviceEnumSchema = z.enum([
  "weed-cutting",
  "bulrush-removal",
  "invasive-species-removal",
  "blanket-weed-removal",
  "water-lily-management",
  "reed-bed-management",
  "trash-and-debris-removal",
  "tree-work",
  "silt-pumping",
  "excavation-and-ditching",
]);

const siteEnumSchema = z.enum([
  "nature-reserves-sssi",
  "castles-heritage-sites",
  "canals-rivers",
  "fisheries",
  "suds-reservoirs",
  "golf-courses",
  "leisure-waterways-marinas",
  "public-private-lakes-ponds",
]);

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Enter a valid calendar date");

const imageItemSchema = (image: () => any) =>
  z.object({
    src: image(),
    alt: z.string(),
  });

const buttonSchema = (image: () => any) =>
  z.object({
    title: z.string().min(1),
    href: z.string().min(1),
  });

const richTextSchema = (image: () => any) =>
  z.object({
    title: z.string(),
    content: z.string(),
    media: optionalMediaSchema(image),
    buttons: z.array(buttonSchema(image)).optional(),
  });

const cardSchema = (image: () => any) =>
  z.object({
    eyebrow: z.string().optional(),
    title: z.string(),
    description: z.string().optional(),
    image: image().optional(),
    href: z.string().optional(),
  });

const testimonialSchema = (image: () => any) =>
  z.object({
    quote: z.string(),
    author: z.string(),
    role: z.string().optional(),
    company: z.string().optional(),
    avatar: image().optional(),
    rating: z.number().optional(),
  });

const carouselSchema = (image: () => any) =>
  z.discriminatedUnion("type", [
    z.object({
      type: z.literal("card"),
      card: z.array(cardSchema(image)),
    }),
    z.object({
      type: z.literal("image"),
      image: z.array(imageItemSchema(image)),
    }),
    z.object({
      type: z.literal("video"),
      video: z.array(videoSchema(image)),
    }),
    z.object({
      type: z.literal("testimonial"),
      testimonial: z.array(testimonialSchema(image)),
    }),
  ]);

const iconSchema = (image: () => any) =>
  z.object({
    icon: iconEnumSchema,
    title: z.string(),
  });

const accordionGroupSchema = (image: () => any) =>
  z.object({
    title: z.string().optional(),
    items: z.array(accordionItemSchema(image)),
  });

const accordionItemSchema = (image: () => any) =>
  z.object({
    title: z.string(),
    blocks: z.array(accordionBlockSchema(image)),
  });

const accordionBlockSchema = (image: () => any) =>
  z.discriminatedUnion("type", [
    z.object({
      type: z.literal("text"),
      heading: z.string().optional(),
      content: z.string(),
      media: optionalMediaSchema(image),
    }),
    z.object({
      type: z.literal("media"),
      heading: z.string().optional(),
      media: mediaSchema(image),
    }),
    z.object({
      type: z.literal("icons"),
      heading: z.string().optional(),
      items: z.array(iconSchema(image)),
    }),
  ]);

const stickyGroupSchema = (image: () => any) =>
  z.object({
    title: z.string(),
    items: z.array(stickyCardSchema(image)),
  });

const stickyCardSchema = (image: () => any) =>
  z.object({
    title: z.string(),
    description: z.string().optional(),
  });

const keyFeatureSchema = (image: () => any) =>
  z.object({
    icon: iconEnumSchema,
    title: z.string(),
    description: z.string().optional(),
  });

const splitContentItemSchema = (image: () => any) =>
  z.object({
    title: z.string(),
    description: z.string(),
  });

const mediaSchema = (image: () => any) =>
  z.preprocess(
    (value) => Array.isArray(value) ? value[0] : value,
    z.discriminatedUnion("type", [
    z.object({
      type: z.literal("image"),
      src: image(),
      alt: z.string().optional(),
    }),
    z.object({
      type: z.literal("video"),
      video: videoSchema(image),
    }),
    z.object({
      type: z.literal("beforeAfter"),
      before: image(),
      after: image(),
      beforeAlt: z.string().optional(),
      afterAlt: z.string().optional(),
    }),
    ]),
  );

const optionalMediaSchema = (image: () => any) =>
  z.preprocess(
    (value) => Array.isArray(value) && value.length === 0 ? undefined : value,
    mediaSchema(image).optional(),
  );

const readMoreSchema = (image: () => any) =>
  z.object({
    title: z.string().min(1),
    href: z.string().min(1),
  });

const videoSchema = (image: () => any) =>
  z.preprocess(
    (value) => {
      const video = Array.isArray(value) ? value[0] : value;
      if (video && typeof video === "object" && "type" in video && !("provider" in video)) {
        return { ...video, provider: video.type };
      }
      return video;
    },
    z.discriminatedUnion("provider", [
    z.object({
      provider: z.literal("youtube"),
      id: z.string(),
      title: z.string().optional(),
    }),
    z.object({
      provider: z.literal("vimeo"),
      id: z.string(),
      title: z.string().optional(),
    }),
    z.object({
      provider: z.literal("html"),
      src: z.string(),
      title: z.string().optional(),
    }),
    ]),
  );

const bannerItemSchema = (image: () => any) =>
  z.discriminatedUnion("type", [
    z.object({
      type: z.literal("logo"),
      image: image(),
      alt: z.string(),
      href: z.string().optional(),
    }),
    z.object({
      type: z.literal("text"),
      text: z.string(),
      href: z.string().optional(),
    }),
  ]);

const home = defineCollection({
  loader: glob({ pattern: "index.md", base: "./src/content/pages" }),

  schema: ({ image }) =>
    z.object({
      seo: z.object({
        title: z.string(),
        description: z.string(),
        image: image().optional(),
      }),
      hero: z.object({
        title: z.string(),
        description: z.string().optional(),
        image: image(),
        alt: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
      introduction: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        content: z.string(),
        media: optionalMediaSchema(image),
        buttons: z.array(buttonSchema(image)).optional(),
        readMore: readMoreSchema(image).optional(),
      }),
      whyChooseUs: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        media: mediaSchema(image),
        items: z.array(iconSchema(image)),
        buttons: z.array(buttonSchema(image)).optional(),
        readMore: readMoreSchema(image).optional(),
      }),
      callToAction: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
    }),
});

const about = defineCollection({
  loader: glob({ pattern: "about.md", base: "./src/content/pages" }),

  schema: ({ image }) =>
    z.object({
      seo: z.object({
        title: z.string(),
        description: z.string(),
        image: image().optional(),
      }),
      hero: z.object({
        title: z.string(),
        description: z.string().optional(),
        image: image(),
        alt: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
      aboutAquaclear: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        content: z.string(),
        media: optionalMediaSchema(image),
        buttons: z.array(buttonSchema(image)).optional(),
        readMore: readMoreSchema(image).optional(),
      }),
      experienceAndExpertise: z.object({
        items: z.array(keyFeatureSchema(image)),
      }),
      truxor: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        media: mediaSchema(image),
        items: z.array(iconSchema(image)),
        buttons: z.array(buttonSchema(image)).optional(),
        readMore: readMoreSchema(image).optional(),
      }),
      howWeWork: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        content: z.string(),
        media: optionalMediaSchema(image),
        buttons: z.array(buttonSchema(image)).optional(),
        readMore: readMoreSchema(image).optional(),
      }),
      callToAction: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
    }),
});

const services = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/services" }),

  schema: ({ image }) =>
    z.object({
      seo: z.object({
        title: z.string(),
        description: z.string(),
        image: image().optional(),
      }),
      overview: z.array(
        z.discriminatedUnion("type", [
          z.object({
            type: z.literal("hero"),
            title: z.string(),
            description: z.string().optional(),
            image: image(),
            alt: z.string().optional(),
            buttons: z.array(buttonSchema(image)).optional(),
          }),
          z.object({
            type: z.literal("pageHeader"),
            eyebrow: z.string().optional(),
            title: z.string(),
            description: z.string().optional(),
          }),
          z.object({
            type: z.literal("richTextSection"),
            eyebrow: z.string().optional(),
            title: z.string(),
            content: z.string(),
            media: optionalMediaSchema(image),
            buttons: z.array(buttonSchema(image)).optional(),
            readMore: readMoreSchema(image).optional(),
            dark: z.boolean().optional(),
            secondary: z.boolean().optional(),
            decoration: z.boolean().optional(),
            imagePosition: z.enum(["left", "right"]).optional(),
          }),
          z.object({
            type: z.literal("richTextSections"),
            eyebrow: z.string().optional(),
            title: z.string().optional(),
            description: z.string().optional(),
            items: z.array(richTextSchema(image)),
            readMore: readMoreSchema(image).optional(),
          }),
          z.object({
            type: z.literal("iconListSection"),
            eyebrow: z.string().optional(),
            title: z.string(),
            description: z.string().optional(),
            media: mediaSchema(image),
            items: z.array(iconSchema(image)),
            buttons: z.array(buttonSchema(image)).optional(),
            readMore: readMoreSchema(image).optional(),
          }),
          z.object({
            type: z.literal("accordionSection"),
            eyebrow: z.string().optional(),
            title: z.string().optional(),
            description: z.string().optional(),
            groups: z.array(accordionGroupSchema(image)),
          }),
          z.object({
            type: z.literal("cards"),
            eyebrow: z.string().optional(),
            title: z.string().optional(),
            description: z.string().optional(),
            items: z.array(cardSchema(image)),
            readMore: readMoreSchema(image).optional(),
            dark: z.boolean().optional(),
            secondary: z.boolean().optional(),
          }),
        ]),
      ).min(1),
      callToAction: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
    }),
});

const servicesIndex = defineCollection({
  loader: glob({ pattern: "servicesIndex.md", base: "./src/content/pages" }),

  schema: ({ image }) =>
    z.object({
      seo: z.object({
        title: z.string(),
        description: z.string(),
        image: image().optional(),
      }),
      hero: z.object({
        title: z.string(),
        description: z.string().optional(),
        image: image(),
        alt: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
      siteSpecific: z.object({
        eyebrow: z.string().optional(),
        title: z.string().optional(),
        description: z.string().optional(),
        items: carouselSchema(image),
        readMore: readMoreSchema(image).optional(),
      }),
      callToAction: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
    }),
});

const weedIdentificationGuide = defineCollection({
  loader: glob({
    pattern: "weed-identification-guide.md",
    base: "./src/content/pages",
  }),

  schema: ({ image }) =>
    z.object({
      seo: z.object({
        title: z.string(),
        description: z.string(),
        image: image().optional(),
      }),
      hero: z.object({
        title: z.string(),
        description: z.string().optional(),
        image: image(),
        alt: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
      guide: z.object({
        eyebrow: z.string().optional(),
        title: z.string().optional(),
        description: z.string().optional(),
        items: z.array(cardSchema(image)),
        readMore: readMoreSchema(image).optional(),
      }),
      margins: z.object({
        eyebrow: z.string().optional(),
        title: z.string().optional(),
        description: z.string().optional(),
        items: z.array(cardSchema(image)),
        readMore: readMoreSchema(image).optional(),
      }),
      callToAction: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
    }),
});

const truxor = defineCollection({
  loader: glob({ pattern: "truxor.md", base: "./src/content/pages" }),

  schema: ({ image }) =>
    z.object({
      seo: z.object({
        title: z.string(),
        description: z.string(),
        image: image().optional(),
      }),
      hero: z.object({
        title: z.string(),
        description: z.string().optional(),
        image: image(),
        alt: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
      truxorExpertise: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        content: z.string(),
        media: optionalMediaSchema(image),
        buttons: z.array(buttonSchema(image)).optional(),
        readMore: readMoreSchema(image).optional(),
      }),
      capabilities: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        media: mediaSchema(image),
        items: z.array(iconSchema(image)),
        buttons: z.array(buttonSchema(image)).optional(),
        readMore: readMoreSchema(image).optional(),
      }),
      aquaclearAndTruxor: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        content: z.string(),
        media: optionalMediaSchema(image),
        buttons: z.array(buttonSchema(image)).optional(),
        readMore: readMoreSchema(image).optional(),
      }),
      callToAction: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
    }),
});

const caseStudies = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/case-studies" }),

  schema: ({ image }) =>
    z.object({
      seo: z.object({
        title: z.string(),
        description: z.string(),
        image: image().optional(),
      }),
      metadata: z.object({
        title: z.string(),
        client: z.string(),
        location: z.string(),
        date: dateSchema,
        services: z.array(serviceEnumSchema).min(1),
        sites: z.array(siteEnumSchema),
        summary: z.string(),
        featured: z.boolean().optional().default(false),
      }),
      overview: z.object({
        items: z.array(
          z.object({
            title: z.string(),
            content: z.string(),
            media: z.array(mediaSchema(image)).max(1).optional(),
            buttons: z.array(buttonSchema(image)).optional(),
            gallery: z.boolean().default(false),
          }),
        ).min(1),
        readMore: readMoreSchema(image).optional(),
      }),
    }),
});

const caseStudiesIndex = defineCollection({
  loader: glob({ pattern: "caseStudiesIndex.md", base: "./src/content/pages" }),

  schema: ({ image }) =>
    z.object({
      seo: z.object({
        title: z.string(),
        description: z.string(),
        image: image().optional(),
      }),
      hero: z.object({
        title: z.string(),
        description: z.string().optional(),
        image: image(),
        alt: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
    }),
});

const clients = defineCollection({
  loader: glob({ pattern: "clients.md", base: "./src/content/pages" }),

  schema: ({ image }) =>
    z.object({
      seo: z.object({
        title: z.string(),
        description: z.string(),
        image: image().optional(),
      }),
      hero: z.object({
        title: z.string(),
        description: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
      trustedBy: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        media: mediaSchema(image),
        items: z.array(iconSchema(image)),
        buttons: z.array(buttonSchema(image)).optional(),
        readMore: readMoreSchema(image).optional(),
      }),
      testimonials: z.object({
        eyebrow: z.string().optional(),
        title: z.string().optional(),
        description: z.string().optional(),
        items: carouselSchema(image),
        readMore: readMoreSchema(image).optional(),
      }),
      callToAction: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
    }),
});

const contact = defineCollection({
  loader: glob({ pattern: "contact.md", base: "./src/content/pages" }),

  schema: ({ image }) =>
    z.object({
      seo: z.object({
        title: z.string(),
        description: z.string(),
        image: image().optional(),
      }),
      getInTouch: z.object({
        eyebrow: z.string().optional(),
        title: z.string().optional(),
        description: z.string().optional(),
      }),
      callToAction: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
        buttons: z.array(buttonSchema(image)).optional(),
      }),
    }),
});

const gallery = defineCollection({
  loader: glob({ pattern: "gallery.md", base: "./src/content/pages" }),
  schema: ({ image }) =>
    z.object({
      seo: z.object({
        title: z.string(),
        description: z.string(),
        image: image().optional(),
      }),

      pageHeader: z.object({
        eyebrow: z.string().optional(),
        title: z.string(),
        description: z.string().optional(),
      }),

      items: z.array(
        z.object({
          metadata: z.object({
            client: z.string(),
            location: z.string(),
            date: dateSchema,
            services: z.array(serviceEnumSchema),
            sites: z.array(siteEnumSchema),
          }),
          media: mediaSchema(image),
        }),
      ),
    }),
});

export const collections = {
  home,
  about,
  services,
  servicesIndex,
  weedIdentificationGuide,
  truxor,
  caseStudies,
  caseStudiesIndex,
  clients,
  contact,
  gallery,
};
