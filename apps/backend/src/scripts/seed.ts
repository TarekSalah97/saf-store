/**
 * One-time store setup for SAF (Egypt).
 *   pnpm --filter backend seed
 *
 * Creates: store currency (EGP), Egypt region with Cash on Delivery, tax region,
 * warehouse (Alexandria), shipping zones by governorate, sales channel,
 * publishable API key, categories/collection and ONE draft sample product
 * that shows the size × colour variant structure (delete it once real products exist).
 *
 * Shipping prices below are placeholders — edit them in the admin dashboard:
 * Settings → Locations & Shipping.
 */
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createCollectionsWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"

/** Egyptian governorates (ISO 3166-2:EG) grouped into delivery zones. */
export const SHIPPING_ZONES: {
  name: string
  fee: number // EGP
  days: string
  governorates: Record<string, string>
}[] = [
  {
    name: "Alexandria",
    fee: 60,
    days: "1–2 days",
    governorates: { "eg-alx": "Alexandria" },
  },
  {
    name: "Cairo & Giza",
    fee: 75,
    days: "2–3 days",
    governorates: { "eg-c": "Cairo", "eg-gz": "Giza", "eg-kb": "Qalyubia" },
  },
  {
    name: "Delta & Canal",
    fee: 85,
    days: "2–4 days",
    governorates: {
      "eg-bh": "Beheira",
      "eg-kfs": "Kafr El Sheikh",
      "eg-gh": "Gharbia",
      "eg-mnf": "Monufia",
      "eg-dk": "Dakahlia",
      "eg-dt": "Damietta",
      "eg-shr": "Sharqia",
      "eg-is": "Ismailia",
      "eg-pts": "Port Said",
      "eg-suz": "Suez",
    },
  },
  {
    name: "Upper Egypt",
    fee: 100,
    days: "3–5 days",
    governorates: {
      "eg-fym": "Faiyum",
      "eg-bns": "Beni Suef",
      "eg-mn": "Minya",
      "eg-ast": "Asyut",
      "eg-shg": "Sohag",
      "eg-kn": "Qena",
      "eg-lx": "Luxor",
      "eg-asn": "Aswan",
    },
  },
  {
    name: "Remote areas",
    fee: 130,
    days: "4–7 days",
    governorates: {
      "eg-ba": "Red Sea",
      "eg-mt": "Matrouh",
      "eg-wad": "New Valley",
      "eg-sin": "North Sinai",
      "eg-js": "South Sinai",
    },
  },
]

/** Orders at or above this subtotal (EGP) ship free. */
export const FREE_SHIPPING_THRESHOLD = 2000

export default async function seedSaf({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillment = container.resolve(Modules.FULFILLMENT)
  const salesChannels = container.resolve(Modules.SALES_CHANNEL)
  const storeService = container.resolve(Modules.STORE)
  const regionService = container.resolve(Modules.REGION)

  if ((await regionService.listRegions({ name: "Egypt" })).length) {
    logger.info("Egypt region already exists — seed has run before, skipping.")
    return
  }

  logger.info("Store, currency and sales channel…")
  const [store] = await storeService.listStores()
  let [channel] = await salesChannels.listSalesChannels({ name: "Default Sales Channel" })
  if (!channel) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: { salesChannelsData: [{ name: "Default Sales Channel" }] },
    })
    channel = result[0]
  }
  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        name: "SAF",
        supported_currencies: [{ currency_code: "egp", is_default: true, is_tax_inclusive: true }],
        default_sales_channel_id: channel.id,
      },
    },
  })

  logger.info("Egypt region (Cash on Delivery)…")
  const {
    result: [region],
  } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Egypt",
          currency_code: "egp",
          countries: ["eg"],
          // pp_system_default = manual payment, captured on delivery → used as Cash on Delivery.
          // Paymob is added in Phase 3.
          payment_providers: ["pp_system_default"],
          is_tax_inclusive: true,
        },
      ],
    },
  })

  // Egyptian VAT 14%, prices are shown VAT-inclusive. Change/zero it in
  // Settings → Tax Regions if the business isn't VAT-registered.
  await createTaxRegionsWorkflow(container).run({
    input: [
      {
        country_code: "eg",
        provider_id: "tp_system",
        default_tax_rate: { name: "VAT", code: "VAT", rate: 14 },
      },
    ],
  })

  logger.info("Warehouse…")
  const {
    result: [warehouse],
  } = await createStockLocationsWorkflow(container).run({
    input: {
      locations: [
        {
          name: "Alexandria Warehouse",
          address: {
            address_1: "Zawya Abd El-Qader, Amreya 1",
            city: "Alexandria",
            country_code: "EG",
          },
        },
      ],
    },
  })
  await updateStoresWorkflow(container).run({
    input: { selector: { id: store.id }, update: { default_location_id: warehouse.id } },
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: warehouse.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  })

  logger.info("Shipping zones by governorate…")
  let [profile] = await fulfillment.listShippingProfiles({ type: "default" })
  if (!profile) {
    const { result } = await createShippingProfilesWorkflow(container).run({
      input: { data: [{ name: "Default Shipping Profile", type: "default" }] },
    })
    profile = result[0]
  }

  const fulfillmentSet = await fulfillment.createFulfillmentSets({
    name: "Egypt delivery",
    type: "shipping",
    service_zones: SHIPPING_ZONES.map((zone) => ({
      name: zone.name,
      geo_zones: Object.keys(zone.governorates).map((code) => ({
        type: "province" as const,
        country_code: "eg",
        province_code: code,
      })),
    })),
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: warehouse.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
  })

  await createShippingOptionsWorkflow(container).run({
    input: SHIPPING_ZONES.map((zone) => {
      const serviceZone = fulfillmentSet.service_zones.find((z) => z.name === zone.name)!
      return {
        name: `Home delivery — ${zone.name}`,
        price_type: "flat" as const,
        provider_id: "manual_manual",
        service_zone_id: serviceZone.id,
        shipping_profile_id: profile.id,
        type: { label: "Home delivery", description: zone.days, code: "standard" },
        prices: [
          { currency_code: "egp", amount: zone.fee },
          { region_id: region.id, amount: zone.fee },
          // Free shipping above the threshold
          {
            region_id: region.id,
            amount: 0,
            rules: [{ attribute: "item_total", operator: "gte" as const, value: FREE_SHIPPING_THRESHOLD }],
          },
        ],
        rules: [
          { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
          { attribute: "is_return", value: "false", operator: "eq" as const },
        ],
      }
    }),
  })
  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: warehouse.id, add: [channel.id] },
  })

  logger.info("Publishable API key for the storefront…")
  const { data: keys } = await query.graph({
    entity: "api_key",
    fields: ["id", "token"],
    filters: { type: "publishable" },
  })
  let apiKey = keys[0]
  if (!apiKey) {
    const { result } = await createApiKeysWorkflow(container).run({
      input: { api_keys: [{ title: "SAF storefront", type: "publishable", created_by: "" }] },
    })
    apiKey = result[0] as typeof apiKey
  }
  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: apiKey.id, add: [channel.id] },
  })

  logger.info("Categories, collection and a draft sample product…")
  const { result: categories } = await createProductCategoriesWorkflow(container).run({
    input: {
      product_categories: [
        { name: "Tops", handle: "tops", is_active: true },
        { name: "Cardigans", handle: "cardigans", is_active: true },
        { name: "Sets", handle: "sets", is_active: true },
      ],
    },
  })
  const {
    result: [collection],
  } = await createCollectionsWorkflow(container).run({
    input: { collections: [{ title: "First Drop", handle: "first-drop" }] },
  })

  const sizes = ["XS", "S", "M", "L", "XL"]
  const colours = ["Cherry Red", "Ice Blue", "Dark Chocolate"]
  await createProductsWorkflow(container).run({
    input: {
      products: [
        {
          title: "Sample Knit Top (delete me)",
          handle: "sample-knit-top",
          subtitle: "Example of how a hero piece is structured",
          description:
            "Draft example product. Shows sizes × colourways as variants with EGP prices and stock. Duplicate or delete it.",
          status: ProductStatus.DRAFT,
          category_ids: [categories[0].id],
          collection_id: collection.id,
          shipping_profile_id: profile.id,
          sales_channels: [{ id: channel.id }],
          metadata: { size_chart: "S: 86cm bust / M: 92cm / L: 98cm (example)" },
          options: [
            { title: "Colour", values: colours },
            { title: "Size", values: sizes },
          ],
          variants: colours.flatMap((colour) =>
            sizes.map((size) => ({
              title: `${colour} / ${size}`,
              sku: `SAMPLE-${colour.split(" ")[0].toUpperCase()}-${size}`,
              options: { Colour: colour, Size: size },
              manage_inventory: true,
              prices: [{ amount: 1450, currency_code: "egp" }],
            }))
          ),
        },
      ],
    },
  })

  const { data: items } = await query.graph({ entity: "inventory_item", fields: ["id"] })
  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: items.map((item) => ({
        location_id: warehouse.id,
        inventory_item_id: item.id,
        stocked_quantity: 10,
      })),
    },
  })

  logger.info("✓ SAF store seeded.")
  logger.info(`Publishable API key (storefront env NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY): ${apiKey.token}`)
}
