import express from 'express';
const url = `${PRICE_API}${encodeURIComponent(symbol)}/quote`;
const res = await fetch(url);
if (!res.ok) throw new Error(`Price fetch failed for ${symbol}`);
const data = await res.json();
// The proxy returns an object containing latestPrice; fall back to close/iexRealtimePrice
const price = data.latestPrice ?? data.iexRealtimePrice ?? data.close ?? null;
if (price == null) throw new Error('No price field in response');
return Number(price);
}


async function getOrCreateStock(symbol) {
const up = symbol.toUpperCase();
let doc = await Stock.findOne({ symbol: up });
if (!doc) doc = await Stock.create({ symbol: up });
return doc;
}


router.get('/stock-prices', async (req, res, next) => {
try {
const { stock, like } = req.query;
if (!stock) return res.status(400).json({ error: 'stock query param required' });


const likeFlag = String(like).toLowerCase() === 'true' || like === 'on' || like === '1';


const doLike = async (doc) => {
if (!likeFlag) return;
// In test mode with no DB, just skip like handling gracefully
if (!Stock.db?.readyState) return;
const anon = anonymizeIp(req.ip || req.headers['x-forwarded-for']);
const hashed = hashIp(anon);
if (!doc.ipHashes.includes(hashed)) {
doc.ipHashes.push(hashed);
await doc.save();
}
};


if (Array.isArray(stock)) {
const [s1, s2] = stock;
const [doc1, doc2] = await Promise.all([getOrCreateStock(s1), getOrCreateStock(s2)]);
await Promise.all([doLike(doc1), doLike(doc2)]);


const [p1, p2] = await Promise.all([fetchPrice(doc1.symbol), fetchPrice(doc2.symbol)]);
const likes1 = doc1.ipHashes.length; // virtual but stored length is fine
const likes2 = doc2.ipHashes.length;
const rel_likes1 = likes1 - likes2;
const rel_likes2 = likes2 - likes1;


return res.json({
stockData: [
{ stock: doc1.symbol, price: p1, rel_likes: rel_likes1 },
{ stock: doc2.symbol, price: p2, rel_likes: rel_likes2 }
]
});
}


const symbol = Array.isArray(stock) ? stock[0] : stock;
const doc = await getOrCreateStock(symbol);
await doLike(doc);
const price = await fetchPrice(doc.symbol);
return res.json({ stockData: { stock: doc.symbol, price, likes: doc.ipHashes.length } });
} catch (err) {
next(err);
}
});


export default router;