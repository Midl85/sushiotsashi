const $=s=>document.querySelector(s)
const paths={
heart:'M12 21 3 12C-3 5 7-1 12 6 17-1 27 5 21 12Z',
bag:'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',
pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Zm3-13a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
down:'M12 3v17m-7-7 7 7 7-7',
bars:'M2 6h20M2 12h20M2 18h20',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
'Популярное':'M13 2c1 6-7 7-5 12q-3-1-3-4c-6 14 17 17 15 3q-1-4-4-6l-1 4q2-6-2-9ZM12 21q-5-2 1-8 6 7-1 8Z',
'Сеты':'M2 9h20v12H2zM2 14h20M9 10v10M15 10v10M4 6l16-4M7 6l14-1',
'Роллы':'M3 8a9 5 0 1 1 18 0 9 5 0 1 1-18 0ZM3 8v8a9 5 0 0 0 18 0V8M9 8q3-4 6 0-3 3-6 0Z',
'Горячие роллы':'M3 13q0-6 9-6t9 6v4q0 5-9 5t-9-5ZM3 13q9 6 18 0M8 5q-2-2 0-4m5 4q-2-2 0-4m5 4q-2-2 0-4',
'Суши':'M2 14q0-9 10-9t10 9ZM4 14v2q0 3 4 3h8q4 0 4-3v-2M11 5l-5 9m11-8-5 8m9-5-3 5',
'Супы':'M2 11h20q-1 9-10 9T2 11ZM8 21h8M12 11l8-9m-4 9 6-5',
'Салаты':'M2 13h20q-2 8-10 8T2 13ZM5 13Q0 3 8 7q4-9 7 0 8-2 4 6M9 10l2 3 4-4',
'Десерты':'M3 11l14-6 4 6v9H3ZM3 11h18M3 16h18M12 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
'Допы':'M3 10h18l-3 10H6ZM9 7a3 3 0 1 1 6 0M12 4l3-3'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const cats=Object.keys(paths).slice(6),popular=[22,0,39,29,13,41,2,80,61,76,8,82]
let cat=cats[0],cart=JSON.parse(localStorage.cart||'{}'),fav=JSON.parse(localStorage.fav||'[]')
const search=$('input'),modal=$('dialog'),content=$('#content')
const money=v=>v.toLocaleString('ru-RU')+' ₽'
const qty=k=>cart[k]||0
const step=k=>`<div class="step"><button aria-label="Убрать одну порцию" data-minus="${k}">−</button>${qty(k)}<button aria-label="Добавить порцию" data-plus="${k}">+</button></div>`
const normalize=s=>s.toLowerCase().replaceAll('ё','е')
function render(){
 const q=normalize(search.value.trim())
 const favMode=cat==='Избранное'
 let items=q?menu.filter(p=>normalize(p.title+' '+p.desc).includes(q)):favMode?fav.map(i=>menu[i]):cat===cats[0]?popular.map(i=>menu[i]):menu.filter(p=>p.cat===cat)
 $('nav').innerHTML=cats.map(c=>`<button data-cat="${c}" class="${c===cat&&!q?'active':''}">${icon(c)}${c}</button>`).join('')
 $('.title').classList.toggle('searching',!!q)
 $('h2').textContent=q?'Результаты поиска':cat
 $('#favorites').classList.toggle('on',fav.length>0)
 $('#bag b').textContent=Object.values(cart).reduce((a,b)=>a+b,0)
 $('.grid').innerHTML=items.map(({id,title,desc,options},index)=>{
 const key=id+'-'+(options.length-1)
 const count=options.at(-1)[0]
 return `<article><button class="photo" data-id="${id}" aria-label="${title}"><img loading="${index<4?'eager':'lazy'}" src="img/${id}.webp" alt="${title}"></button>
 ${popular.slice(0,2).includes(id)?'<span class="tag">Хит</span>':''}
 <button aria-pressed="${fav.includes(id)}" aria-label="Избранное" class="round fav ${fav.includes(id)?'on':''}" data-fav="${id}">${icon('heart')}</button>
 <div class="copy"><h3><button data-id="${id}">${title}</button></h3>
 ${count?'<small>'+count+' шт.</small>':''}<p>${desc}</p>
 <div class="line">${money(options.at(-1)[1])}${qty(key)?step(key):`<button class="round plus gold" aria-label="Добавить ${title}" data-${options.length>1?'id':'plus'}="${options.length>1?id:key}">+</button>`}</div></div></article>`
 }).join('')||`<div class="empty">${q?'Ничего не нашли. Попробуйте другое название.':'Нажмите на сердечко, чтобы сохранить блюдо.'}<br><button class="primary" data-cat="Популярное">К меню</button></div>`
}
function select(c){
 cat=c;search.value='';render()
 $('nav').scrollIntoView()
 const active=$('nav .active')
 $('nav').scrollLeft=active?active.offsetLeft-16:0
}
function show(html){
 content.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function product(id,n=menu[id].options.length-1){
 const {title,desc,options}=menu[id],key=id+'-'+n
 show(`<img class="detail" src="img/${id}.webp" alt="${title}"><h2>${title}</h2><p>${desc}</p>
 ${options.length>1?`<div class="options">${options.map(([count],i)=>`<button data-size="${id}-${i}" class="${i===n?'selected':''}">${count} шт.</button>`).join('')}</div>`:''}
 <div class="line">${money(options[n][1])}<button class="primary" data-add="${key}">В корзину</button></div>`)
}
function change(k,n){
 cart[k]=qty(k)+n
 if(cart[k]<=0)delete cart[k]
 localStorage.cart=JSON.stringify(cart)
 render()
}
const tel='<a class="primary" href="tel:+79671607000">+7 (967) 160-70-00</a>'
const address='г. Ступино, Приокский переулок, 9, корп. 1'
const delivery='Уточните зону, стоимость и время доставки по телефону кафе.'
const wa='<a class="primary" target="_blank" rel="noopener" href="https://wa.me/qr/PGR4CUCDCUDGK1">Открыть WhatsApp ↗</a>'
let summary
function basket(order=false){
 let total=0
 summary='Здравствуйте! Хочу заказать:\n'
 let rows=Object.entries(cart).map(([k,num])=>{
 const [id,n]=k.split('-'),{title,options}=menu[id],[count,price]=options[n],sum=num*price
 total+=sum
 const name=title+(count?' ('+count+' шт.)':'')
 summary+=name+' × '+num+' — '+money(sum)+'\n'
 return `<div class="item"><img src="img/${id}.webp" alt=""><div>${name}<br><small>${order?num+' × '+money(price):money(sum)}</small></div>${order?'':step(k)}</div>`
 }).join('')
 summary+='Итого без доставки: '+money(total)
 const next=order?`<p>Скопируйте заказ и отправьте его кафе в WhatsApp или позвоните. Адрес и стоимость доставки согласуйте с оператором.</p><button class="step" id="copy">Скопировать заказ</button>${wa}${tel}`:'<button class="primary" id="order">К оформлению</button>'
 show(`<h2>${order?'Ваш заказ':'Корзина'}</h2>${rows?rows+'<div class="line">Итого <span>'+money(total)+'</span></div><p class="muted">Без учёта доставки</p>'+next:'<p>Здесь пока пусто</p><button class="primary" data-cat="Популярное">Выбрать блюда</button>'}`)
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(b.matches('.close'))modal.close()
 if(d.cat){modal.close();select(d.cat)}
 if(b.id==='favorites')select('Избранное')
 if(d.fav){const id=+d.fav;fav=fav.includes(id)?fav.filter(x=>x!==id):[id,...fav];localStorage.fav=JSON.stringify(fav);render()}
 if(d.id)product(+d.id)
 if(d.size)product(...d.size.split('-').map(Number))
 if(d.add){change(d.add,1);modal.close()}
 if(d.plus||d.minus){change(d.plus||d.minus,d.plus?1:-1);if(modal.open)basket()}
 if(b.id==='bag')basket()
 if(b.id==='order')basket(true)
 if(b.id==='copy'){
 try{await navigator.clipboard.writeText(summary);b.textContent='Заказ скопирован ✓'}
 catch{const t=document.createElement('textarea');t.value=summary;t.rows=7;b.replaceWith(t);t.select()}
 }
 if(d.info)show(d.info==='delivery'?'<h2>Доставка</h2>'+delivery+tel:`<h2>${d.info==='address'?'Наш адрес':'Контакты'}</h2><p>${address}</p><a target="_blank" rel="noopener" href="https://yandex.ru/maps/?text=${encodeURIComponent(address)}">Показать на карте ↗</a><p>${delivery}</p>${tel}${wa}<a href="https://t.me/sushiotsashi">Telegram ↗</a>`)
})
modal.onclick=e=>{if(e.target===modal)modal.close()}
search.oninput=render
render()
