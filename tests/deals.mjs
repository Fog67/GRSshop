// Run from the repository root with node --env-file=.env.before-neon tests/deals.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import ts from "typescript";
import { PrismaClient } from "@prisma/client";

const url = new URL(process.env.DATABASE_URL);
assert.equal(url.hostname, "localhost");
const schema = "test_" + randomUUID().replaceAll("-", "");
url.searchParams.set("schema", schema);
process.env.DATABASE_URL = url.href;
execFileSync(process.execPath, ["node_modules/prisma/build/index.js", "db", "push", "--skip-generate"], { stdio: "pipe" });
const db = new PrismaClient({ datasourceUrl: url.href });
const source = readFileSync("src/modules/offers/index.ts", "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const api = {};
new Function("exports", "require", outputText)(api, () => ({ db }));
const { transact, expireDeals, DealError } = api;

try {
  assert.equal((await db.$queryRaw`SELECT current_schema() AS name`)[0].name, schema);
  for (const id of ["seller","alice","bob"]) await db.user.create({ data: {
    id, email: id + "@example.test", name: id, sellerProfile: { create: { shopName: id } },
  } });
  const brand = await db.brand.create({ data: { name: "Test", slug: "test" } });
  const category = await db.category.create({ data: { name: "Test", slug: "test" } });
  for (const id of ["a","b","c","d","e"]) await db.listing.create({ data: {
    id, sellerId: "seller", title: id, description: id, brandId: brand.id, categoryId: category.id, gender: "MEN", size: "M",
    color: "red", material: "wool", condition: "NEW", price: 1000, status: "PUBLISHED",
  } });
  const run = (actor, op, args) => transact(actor, op, { listingId: "a", ...args });
  const bid = price => run("alice","offer",{price});
  const review = { rating: 5, text: "Отлично" };
  await assert.rejects(run("alice","review",review), DealError);
  await assert.rejects(run("seller","offer",{price:800}), DealError);
  await assert.rejects(bid(699), DealError);
  const first = await bid(700);
  await assert.rejects(run("bob","accept",{offerId:first}),DealError);
  await run("seller","reject",{offerId:first});
  await assert.rejects(bid(700),DealError);
  const second = await bid(750);
  await db.offer.update({where:{id:second},data:{expiresAt:new Date(0)}});
  await expireDeals();
  assert.equal((await db.offer.findUnique({where:{id:second}})).status,"EXPIRED");
  const offerId = await bid(800);
  await run("seller","counter",{offerId,price:900});
  await run("alice","agree",{offerId});
  const hold = await db.reservation.findUnique({where:{offerId}});
  assert.equal(+hold.price,900);
  await assert.rejects(run("bob","buy",{price:1000}),DealError);
  await assert.rejects(run("alice","buy",{price:800,reservationId:hold.id}),DealError);
  await run("alice","buy",{price:900,reservationId:hold.id});
  await assert.rejects(run("bob","review",review),DealError);
  await run("alice","review",review);
  await assert.rejects(run("alice","review",review),DealError);
  await run("alice","buy",{listingId:"b",price:1000});
  await run("alice","review",{...review,listingId:"b",rating:3});
  assert.equal(+(await db.sellerProfile.findUnique({where:{userId:"seller"}})).rating,4);
  const c = {listingId:"c"};
  for(const price of [700,710,720]){
    const id = await run("alice","offer",{...c,price});
    await run("seller",price === 720 ? "accept" : "reject",{...c,offerId:id});
  }
  await db.reservation.updateMany({where:c,data:{expiresAt:new Date(0)}});
  await expireDeals();
  await assert.rejects(run("alice","offer",{...c,price:730}),DealError);
  const purchases = await Promise.allSettled(["alice","bob"].map(actor=>run(actor,"buy",{...c,price:1000})));
  assert.equal(purchases.filter(p=>p.status==="fulfilled").length,1);
  assert.equal(await db.order.count({where:c}),1);
  const cart = await db.cart.create({data:{ userId:"alice", items:{create:[{listingId:"d"},{listingId:"e"}]} }});
  const bidId = await run("alice","offer",{listingId:"e",price:740});
  await run("seller","accept",{listingId:"e",offerId:bidId});
  const reservation = await db.reservation.findUniqueOrThrow({where:{offerId:bidId}});
  const items = [{listingId:"d",price:1000},{listingId:"e",price:740,reservationId:reservation.id}];
  await assert.rejects(api.checkoutCart("bob",items),DealError);
  await assert.rejects(api.checkoutCart("alice",[items[0],{...items[1],price:739}]),DealError);
  assert.equal(await db.cartItem.count({where:{cartId:cart.id}}),2);
  assert.equal(await db.order.count({where:{listingId:"d"}}),0);
  const ids = await api.checkoutCart("alice",items);
  assert.equal(ids.length,2);
  const sum = await db.order.aggregate({where:{id:{in:ids}},_sum:{finalPrice:true}});
  assert.equal(Number(sum._sum.finalPrice),1740);
  assert.equal(await db.cartItem.count({where:{cartId:cart.id}}),0);
  await assert.rejects(api.checkoutCart("alice",items),DealError);
  console.log("PASS cart checkout, reservation price, rollback, duplicate checkout");
  console.log("PASS offers, expiry, reservations, concurrent purchases, reviews, rating");
} finally {
  await db.$executeRawUnsafe('DROP SCHEMA "' + schema + '" CASCADE');
  await db.$disconnect();
}
