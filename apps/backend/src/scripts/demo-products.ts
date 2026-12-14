/**
 * SAMPLE products from the SS27 line sheet, so the site can be reviewed before real products
 * and photos exist. Prices and descriptions are placeholders. Images are the line-sheet sketches,
 * served by the storefront from /demo-products/.
 *
 * On the server (from ~/saf-store/deploy):
 *   Add:     docker compose exec backend npx medusa exec ./src/scripts/demo-products.js
 *   Remove:  docker compose exec backend npx medusa exec ./src/scripts/demo-products.js remove
 *
 * Locally: npx medusa exec ./src/scripts/demo-products.ts [remove]
 * Set DEMO_ASSETS_URL to the storefront address if it differs from MEDUSA_BACKEND_URL
 * (e.g. http://localhost:3000 in development).
 *
 * Every product is tagged with metadata.demo = true and is skipped if its handle already exists.
 */
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import { createProductsWorkflow, deleteProductsWorkflow } from "@medusajs/medusa/core-flows"

const SIZES = ["XS", "S", "M", "L", "XL"]

type Demo = {
  handle: string
  title: string
  code: string
  category?: "tops" | "cardigans" | "sets"
  price: number // EGP, placeholder
  colours: string[]
  fabric: string
  image: string
  description: string
}

/** In the order the shop shows them (newest first): a mix, so the home page shows sets, tops and trousers. */
export const DEMO_PRODUCTS: Demo[] = [
  {
    handle: "riva-lounge-set",
    title: "The Riva Lounge Set",
    code: "SET 01",
    category: "sets",
    price: 2650,
    colours: ["Sand", "Stone"],
    fabric: "Riva",
    image: "set-01.webp",
    description:
      "A relaxed crew-neck top with an asymmetric handkerchief hem and a gathered drawstring at the side, paired with soft wide-leg drawstring trousers.",
  },
  {
    handle: "everyday-tee",
    title: "The Everyday Tee",
    code: "TEE 05",
    category: "tops",
    price: 650,
    colours: ["Black", "White", "Sand"],
    fabric: "Piano",
    image: "tee-05.webp",
    description: "The tee you'll reach for every day: a clean crew neck, a neat fit and a soft hand.",
  },
  {
    handle: "zip-track-set",
    title: "The Zip Track Set",
    code: "SET 02",
    category: "sets",
    price: 2950,
    colours: ["Burgundy", "Camel"],
    fabric: "Summer 230",
    image: "set-02.webp",
    description:
      "A funnel-neck zip jacket with a drawstring waist and pintuck seams, with matching wide-leg trousers. Made to be worn together or apart.",
  },
  {
    handle: "lettuce-edge-mock-neck",
    title: "Lettuce-Edge Mock Neck",
    code: "TEE 01",
    category: "tops",
    price: 950,
    colours: ["Ivory", "Black", "Sage"],
    fabric: "Piano",
    image: "tee-01.webp",
    description: "A fitted long-sleeve mock neck with a soft lettuce edge along the neck, centre seam and cuffs.",
  },
  {
    handle: "balloon-trousers",
    title: "Balloon Trousers",
    code: "PANT 02",
    price: 1250,
    colours: ["Sand", "Sage"],
    fabric: "Magic 5",
    image: "pant-02.webp",
    description: "Pleated balloon-leg trousers with an elastic waist and gathered cuffs.",
  },
  {
    handle: "utility-jacket",
    title: "Utility Jacket",
    code: "SET 03 jacket",
    category: "cardigans",
    price: 1650,
    colours: ["Espresso", "Sage"],
    fabric: "Magic 5",
    image: "jacket-03.webp",
    description: "The jacket from the Utility Set: boxy fit, full zip, patch pockets and a toggle hem.",
  },
  {
    handle: "utility-set",
    title: "The Utility Set",
    code: "SET 03",
    category: "sets",
    price: 2950,
    colours: ["Espresso", "Sage"],
    fabric: "Magic 5",
    image: "set-03.webp",
    description:
      "A boxy zip jacket with patch pockets and a toggle hem, with relaxed straight trousers. Easy, polished and comfortable all day.",
  },
  {
    handle: "contrast-collar-polo",
    title: "Contrast Collar Polo",
    code: "TEE 02",
    category: "tops",
    price: 850,
    colours: ["Navy", "Sand"],
    fabric: "Piano",
    image: "tee-02.webp",
    description: "A short-sleeve knit polo with an open V neck and crisp white collar and cuffs.",
  },
  {
    handle: "wrap-flare-trousers",
    title: "Wrap Flare Trousers",
    code: "PANT 01",
    price: 1350,
    colours: ["Black", "Brown"],
    fabric: "Sporty 61",
    image: "pant-01.webp",
    description: "High-waisted flared trousers with a draped wrap panel and a side drawstring tie.",
  },
  {
    handle: "zip-track-jacket",
    title: "Zip Track Jacket",
    code: "SET 02 jacket",
    category: "cardigans",
    price: 1650,
    colours: ["Burgundy", "Camel"],
    fabric: "Summer 230",
    image: "jacket-02.webp",
    description: "The jacket from the Zip Track Set: funnel neck, full zip, drawstring waist and pintuck seams.",
  },
  {
    handle: "placket-long-sleeve-tee",
    title: "Placket Long-Sleeve Tee",
    code: "TEE 03",
    category: "tops",
    price: 900,
    colours: ["Black", "Espresso", "Ivory"],
    fabric: "S.J Lycra",
    image: "tee-03.webp",
    description: "A relaxed long-sleeve tee with a ruffled centre placket and a curved hem.",
  },
  {
    handle: "scoop-tank",
    title: "Scoop Tank",
    code: "TEE 06",
    category: "tops",
    price: 550,
    colours: ["Black", "White", "Sand"],
    fabric: "Piano",
    image: "tee-06.webp",
    description: "A fitted scoop-neck tank with a double-stitched neckline. Wear it alone or layered.",
  },
  {
    handle: "ruched-long-sleeve-top",
    title: "Ruched Long-Sleeve Top",
    code: "TEE 04",
    category: "tops",
    price: 900,
    colours: ["Black", "Brown"],
    fabric: "Rozita",
    image: "tee-04.webp",
    description: "A soft long-sleeve top with gentle ruching at the side for an easy, flattering drape.",
  },
  {
    handle: "long-sleeve-crew",
    title: "Long-Sleeve Crew",
    code: "TEE 07",
    category: "tops",
    price: 750,
    colours: ["White", "Black", "Sand"],
    fabric: "Piano",
    image: "tee-07.webp",
    description: "A slim long-sleeve crew neck, the base layer for every season.",
  }
]

export default async function demoProducts({ container, args }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const productService = container.resolve(Modules.PRODUCT)
  const handles = DEMO_PRODUCTS.map((p) => p.handle)
  const existing = await productService.listProducts({ handle: handles }, { select: ["id", "handle"] })

  if (args?.[0] === "remove") {
    if (!existing.length) return logger.info("No sample products to remove.")
    await deleteProductsWorkflow(container).run({ input: { ids: existing.map((p) => p.id) } })
    return logger.info(`Removed ${existing.length} sample products.`)
  }

  const base = (process.env.DEMO_ASSETS_URL || process.env.MEDUSA_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")
  const salesChannels = container.resolve(Modules.SALES_CHANNEL)
  const fulfillment = container.resolve(Modules.FULFILLMENT)
  const [channel] = await salesChannels.listSalesChannels({ name: "Default Sales Channel" })
  const [profile] = await fulfillment.listShippingProfiles({ type: "default" })
  const categories = await productService.listProductCategories({}, { select: ["id", "handle"] })
  const [collection] = await productService.listProductCollections({ handle: "first-drop" })
  if (!channel || !profile) throw new Error("Run the store seed first (sales channel / shipping profile missing).")

  const have = new Set(existing.map((p) => p.handle))
  const todo = [...DEMO_PRODUCTS].reverse().filter((p) => !have.has(p.handle)) // newest-first lists show SET 01 first
  if (!todo.length) return logger.info("Sample products already exist — nothing to add.")

  // One at a time so created_at order is stable (the shop lists newest first).
  for (const p of todo) {
    const url = `${base}/demo-products/${p.image}`
    const category = categories.find((c) => c.handle === p.category)
    await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: p.title,
            handle: p.handle,
            subtitle: `${p.code} · SS27`,
            description: p.description,
            material: p.fabric,
            status: ProductStatus.PUBLISHED,
            thumbnail: url,
            images: [{ url }],
            category_ids: category ? [category.id] : [],
            collection_id: collection?.id,
            shipping_profile_id: profile.id,
            sales_channels: [{ id: channel.id }],
            metadata: { demo: true },
            options: [
              { title: "Colour", values: p.colours },
              { title: "Size", values: SIZES },
            ],
            variants: p.colours.flatMap((colour) =>
              SIZES.map((size) => ({
                title: `${colour} / ${size}`,
                sku: `DEMO-${p.handle.toUpperCase()}-${colour.toUpperCase()}-${size}`,
                options: { Colour: colour, Size: size },
                // Sample products: always "in stock", no inventory to manage
                manage_inventory: false,
                prices: [{ amount: p.price, currency_code: "egp" }],
              }))
            ),
          },
        ],
      },
    })
  }
  logger.info(`✓ Added ${todo.length} sample products (images from ${base}/demo-products/).`)
}
