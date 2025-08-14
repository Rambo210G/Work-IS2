async function getJSON(url) {
const res = await fetch(url);
if (!res.ok) throw new Error('Request failed');
return res.json();
}


const singleForm = document.getElementById('single-form');
const singleOut = document.getElementById('single-output');
const pairForm = document.getElementById('pair-form');
const pairOut = document.getElementById('pair-output');


singleForm.addEventListener('submit', async (e) => {
e.preventDefault();
const stock = document.getElementById('stock').value.trim();
const like = document.getElementById('like').checked;
try {
const data = await getJSON(`/api/stock-prices?stock=${encodeURIComponent(stock)}${like ? '&like=true' : ''}`);
singleOut.textContent = JSON.stringify(data, null, 2);
} catch (err) {
singleOut.textContent = err.message;
}
});


pairForm.addEventListener('submit', async (e) => {
e.preventDefault();
const s1 = document.getElementById('stock1').value.trim();
const s2 = document.getElementById('stock2').value.trim();
const like = document.getElementById('like2').checked;
try {
const qs = new URLSearchParams({ 'stock': s1 });
qs.append('stock', s2);
if (like) qs.set('like', 'true');
const data = await getJSON(`/api/stock-prices?${qs.toString()}`);
pairOut.textContent = JSON.stringify(data, null, 2);
} catch (err) {
pairOut.textContent = err.message;
}
});