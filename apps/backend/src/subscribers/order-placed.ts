/**
 * Emails for a new order, sent with Resend (free plan): a confirmation to the customer,
 * if they gave an email, and an alert to the store owner.
 *
 * Needs RESEND_API_KEY and ORDER_EMAIL_FROM (an address on a domain verified in Resend).
 * Without them nothing is sent; the order is still in the dashboard.
 */
import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

const esc = (value: unknown) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  )

const egp = (amount: unknown) => `EGP ${Math.round(Number(amount)).toLocaleString("en-US")}`

async function send(
  orderId: string,
  kind: "customer" | "owner",
  message: { to: string; subject: string; html: string }
) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "content-type": "application/json",
      // The same event delivered twice sends one email
      "idempotency-key": `order-placed/${kind}/${orderId}`,
    },
    body: JSON.stringify({ from: process.env.ORDER_EMAIL_FROM, ...message }),
    signal: AbortSignal.timeout(15_000),
  })
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`)
}

export default async function orderPlaced({ event, container }: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (!process.env.RESEND_API_KEY || !process.env.ORDER_EMAIL_FROM) {
    logger.info(`Order ${event.data.id}: emails are not configured, none sent.`)
    return
  }

  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: "order",
    fields: ["id", "display_id", "email", "total", "item_total", "shipping_total", "items.*", "shipping_address.*"],
    filters: { id: event.data.id },
  })
  if (!order) return

  const to = order.shipping_address
  const lines = (order.items ?? [])
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${esc(i?.product_title ?? i?.title)}<br><small>${esc(i?.variant_title)} · Qty ${esc(i?.quantity)}</small></td>` +
        `<td align="right" valign="top" style="padding:6px 0">${egp(Number(i?.unit_price) * Number(i?.quantity))}</td></tr>`
    )
    .join("")
  const summary = `
    <table width="100%" style="border-collapse:collapse">${lines}
      <tr><td style="padding-top:12px;border-top:1px solid #dee9f2">Delivery</td><td align="right" style="padding-top:12px;border-top:1px solid #dee9f2">${Number(order.shipping_total) ? egp(order.shipping_total) : "Free"}</td></tr>
      <tr><td style="padding:6px 0"><strong>Total, cash on delivery</strong></td><td align="right"><strong>${egp(order.total)}</strong></td></tr>
    </table>
    <p><strong>Delivery to</strong><br>${esc(to?.first_name)} ${esc(to?.last_name)}<br>${esc(to?.address_1)}<br>${esc(to?.city)}<br>${esc(to?.phone)}${to?.address_2 ? `<br>Note: ${esc(to.address_2)}` : ""}</p>`
  const wrap = (body: string) =>
    `<div style="max-width:560px;margin:auto;padding:24px;font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#3c2722">${body}</div>`

  const jobs: Promise<void>[] = []
  if (order.email) {
    jobs.push(
      send(order.id, "customer", {
        to: order.email,
        subject: `Your SAF order #${order.display_id}`,
        html: wrap(
          `<h1 style="color:#8e1826;font-size:22px">Thank you, ${esc(to?.first_name)}.</h1>` +
            `<p>We have your order #${esc(order.display_id)}. Please have ${egp(order.total)} ready in cash when it arrives.</p>${summary}`
        ),
      })
    )
  }
  if (process.env.ORDER_NOTIFY_EMAIL) {
    const url = `${process.env.MEDUSA_BACKEND_URL ?? ""}/app/orders/${order.id}`
    jobs.push(
      send(order.id, "owner", {
        to: process.env.ORDER_NOTIFY_EMAIL,
        subject: `New order #${order.display_id}: ${egp(order.total)}, ${to?.city ?? ""}`,
        html: wrap(`<h1 style="font-size:20px">New order #${esc(order.display_id)}</h1>${summary}<p><a href="${esc(url)}">Open in the dashboard</a></p>`),
      })
    )
  }
  // An email problem must never affect the order itself
  for (const result of await Promise.allSettled(jobs)) {
    if (result.status === "rejected") logger.error(`Order ${order.id}: email failed — ${result.reason}`)
  }
}

export const config: SubscriberConfig = { event: "order.placed" }
