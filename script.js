let selectedAmount=10;
const cfg=window.BBM_CONFIG||{};
const toast=(m)=>{const e=document.getElementById('toast');if(!e)return;e.textContent=m;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),3500)};
document.querySelectorAll('[data-amount]').forEach(b=>b.addEventListener('click',()=>{selectedAmount=Number(b.dataset.amount);document.querySelectorAll('[data-amount]').forEach(x=>x.classList.toggle('selected',x===b));document.getElementById('customAmount').value=''}));
document.getElementById('customAmount').addEventListener('input',e=>{if(e.target.value)document.querySelectorAll('[data-amount]').forEach(b=>b.classList.remove('selected'))});
document.getElementById('donateButton').addEventListener('click',()=>{const v=Number(document.getElementById('customAmount').value);const amount=v>0?v:selectedAmount;if(!Number.isFinite(amount)||amount<1||amount>10000){toast('Bitte einen Betrag zwischen 1 € und 10.000 € eingeben.');return}if(cfg.donationUrl){const u=new URL(cfg.donationUrl);u.searchParams.set('amount',amount.toFixed(2));location.href=u.toString()}else toast('Noch kein Zahlungslink hinterlegt – Testmodus.')});
const ticket=document.getElementById('ticketLink');if(cfg.ticketCheckoutUrl){ticket.href=cfg.ticketCheckoutUrl;ticket.target='_blank';ticket.rel='noopener noreferrer';ticket.className='btn btn-red';ticket.textContent='TICKETS KAUFEN ↗'}
const menu=document.querySelector('.menu-toggle');if(menu)menu.addEventListener('click',()=>{const n=document.getElementById('navlinks');n.classList.toggle('open');menu.setAttribute('aria-expanded',n.classList.contains('open')?'true':'false')});
document.querySelectorAll('#navlinks a').forEach(a=>a.addEventListener('click',()=>document.getElementById('navlinks').classList.remove('open')));
document.getElementById('year').textContent=new Date().getFullYear();
document.getElementById('logout').addEventListener('click',async()=>{await fetch('/api/logout',{method:'POST'});location.href='/login.html'});