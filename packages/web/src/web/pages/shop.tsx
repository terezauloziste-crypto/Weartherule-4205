import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Asterisk, Check, ChevronRight, CircleAlert, Menu, Minus, Plus, Search, ShieldCheck, ShoppingBag, Truck, X } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { delivery, freeDelivery, productById, products, sizes, type Product } from '../../shared/catalog';
import { colorCodes, colors, hoodieMeasurements, reference, referenceLink, shopVariant, teeMeasurements, type Color, type Size } from '../../shared/variants';
import { infoPages, merchant, ShopInfo, type InfoPage } from './shop-info';
import { useCheckout, useOrder, useShop } from '../queries/shop';
import '../shop.css';

const filters = [{id:'vse',label:'Vše'},{id:'tricka',label:'Trička'},{id:'mikiny',label:'Mikiny'},{id:'novinky',label:'Novinky'}] as const;
type Filter = typeof filters[number]['id'];
const collections = {
  zeny: { nav:'Ženy', title:'Pro ženy', photo:'wtr-women-dusk', ids:['too-much','red-flag','need-a-problem','bad-choices','plans-tomorrow','too-slavic'] },
  muzi: { nav:'Muži', title:'Pro muže', photo:'wtr-men-natural-waterfront', ids:['crazy-girlfriend','too-slavic','cold-weather','plans-tomorrow','need-a-problem','bad-choices'] },
  deti: { nav:'Děti', title:'Pro děti', photo:'wtr-kids-waterfront', ids:[] },
  doplnky: { nav:'Doplňky', title:'Doplňky', photo:'wtr-accessories-waterfront', ids:[] },
} as const;
type Collection = keyof typeof collections;
const collectionKeys = Object.keys(collections) as Collection[];

type Line = { id: string; size: Size; color: Color; quantity: number };
const variantPhoto = (line:Line) => {const product=productById(line.id);return product ? shopVariant(product,line.color)?.photo ?? product.image : '';};
const price = (v: number) => new Intl.NumberFormat('cs-CZ', {style:'currency',currency:'CZK',maximumFractionDigits:0}).format(v);
// Use fresh filenames for the retouched product photos so old cached images aren't reused.
const retouchedProductPhoto = /^(?:girlfriend|party|problem|slavic|too-much|red-flag|choices|cold)$|^reference\/(?:girlfriend|party|problem|slavic|too-much|red-flag|choices|cold)-\d(?:-print)?$/;
const image = (name: string) => `/images/${name}${retouchedProductPhoto.test(name) && name !== 'reference/problem-1-print' ? '-retouched' : ''}.webp`;
function readCart(): Line[] {
  try { const list: Line[] = JSON.parse(localStorage.getItem('wtr-cart') || '[]'); return list.map(i=>({...i,color:i.color??'bila'} as Line)).filter(i=>{const p=productById(i.id); return p && shopVariant(p,i.color)?.available.includes(i.size) && Number.isInteger(i.quantity) && i.quantity>=1 && i.quantity<=10;}); } catch { return []; }
}
function Wordmark({ header = false }: { header?: boolean }) {
  return <span className="wordmark">WEAR THE RULE{!header && <span>✳</span>}</span>;
}
function Panel({title, close, children, wide=false}: {title:string;close:()=>void;children:ReactNode;wide?:boolean}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const el=dialog.current; if(el && !el.open) el.showModal(); const before=document.body.style.overflow; document.body.style.overflow='hidden'; return () => { el?.close(); document.body.style.overflow=before; }; }, []);
  return <dialog className={`panel ${wide ? 'wide':''}`} ref={dialog} onCancel={e=>{e.preventDefault(); close();}} onClick={e=>{if(e.target===e.currentTarget) close();}} aria-label={title}><div className="panel-inner"><div className="panel-head"><h2>{title}</h2><button className="icon" aria-label="Zavřít" onClick={close}><X size={23}/></button></div>{children}</div></dialog>;
}
function ProductPanel({product, close, add, initialColor}: {product:Product;close:()=>void;add:(p:Product,s:Size,c:Color)=>void;initialColor:Color}) {
  const [size,setSize]=useState<Size>();
  const [color,setColor]=useState(initialColor);
  const [selectedView,setSelectedView]=useState(0);
  const [error,setError]=useState(false);
  const source=reference[product.id];
  const variant=shopVariant(product,color)!;
  const printPhoto=shopVariant(product,'bila')!.photo;
  const modelPhoto=color==='cerna'&&source.blackModel?source.blackModel:source.model;
  const gallery=[{label:'Zezadu',photo:variant.photo},{label:'Detail potisku',photo:`${printPhoto}-print`},{label:'Na postavě',photo:modelPhoto}];
  const guide=product.kind==='tricka'?teeMeasurements:hoodieMeasurements;
  return <Panel title="Detail produktu" close={close} wide>
    <div className="product-gallery"><img className="detail-image" src={image(gallery[selectedView].photo)} alt={`${product.name} — ${gallery[selectedView].label}`}/>
      <div className="gallery-views" aria-label="Pohledy produktu">{gallery.map((view,index)=><button key={view.label} aria-pressed={selectedView===index} onClick={()=>setSelectedView(index)}><img src={image(view.photo)} alt=""/><span>{view.label}</span></button>)}</div>
      {selectedView===2&&<p className="gallery-note">{modelPhoto===source.blackModel?'Černá':'Bílá'} varianta. Výška modelu a velikost na fotce nejsou uvedeny.</p>}
      {selectedView===1&&<p className="gallery-note">Výřez z fotografie bílé varianty.</p>}
    </div>
    <div className="detail-body"><p className="meta">{product.kind==='tricka'?'GRAFICKÉ TRIČKO':'GRAFICKÁ MIKINA'} / UNISEX</p><h3>{product.name}</h3><p className="detail-price">{price(product.price)}</p><p>Potisk: „{product.print}“</p>
      {product.id==='bad-choices'&&<p className="fit-note">Volný oversized střih, podšitá kapuce a klokaní kapsa. NOFLTRS uvádí gramáž 320 g/m².</p>}
      <p className="meta size-caption">BARVA / {colors[color].name}</p>
      <div className="swatches" aria-label="Vyber barvu">{colorCodes.filter(c=>shopVariant(product,c)?.available.length).map(c=><button key={c} aria-label={colors[c].name} title={colors[c].name} aria-pressed={c===color} onClick={()=>{setColor(c);setSelectedView(0);setError(false);if(size&&!shopVariant(product,c)?.available.includes(size))setSize(undefined);}}><span style={{background:colors[c].hex}}/></button>)}</div>
      <p className="meta size-caption">VELIKOST {size ? ` / ${size}` : ''}</p>
      <div className="sizes">{sizes.filter(s=>colorCodes.some(c=>shopVariant(product,c)?.available.includes(s))).map(s=><button key={s} className={size===s?'active':''} aria-pressed={size===s} disabled={!variant.available.includes(s)} onClick={()=>{setSize(s);setError(false);}}>{s}</button>)}</div>
      <details className="size-guide"><summary>Tabulka velikostí (cm)</summary><p>Rozměry oblečení podle NOFLTRS. Porovnej je s kouskem, který ti sedí. Chybějící rozměry zdroj neuvádí.</p><table><thead><tr><th>Velikost</th><th>Hrudník</th><th>Ramena</th><th>Délka</th><th>Rukáv</th></tr></thead><tbody>{guide.map(row=><tr key={row[0]}>{row.map((value,i)=>i===0?<th key={i} scope="row">{value}</th>:<td key={i}>{value.toLocaleString('cs-CZ')}</td>)}</tr>)}</tbody></table></details>
      {error&&<p role="alert" className="error">Nejdřív vyber velikost.</p>}
      <button className="cta full" onClick={()=>size?add(product,size,color):setError(true)}>PŘIDAT DO KOŠÍKU <ShoppingBag size={17}/></button>
      <p className="source-note">Fotky, rozměry a varianty: <a href={referenceLink(product)} target="_blank" rel="noreferrer">NOFLTRS <ArrowUpRight size={12}/></a>. {retouchedProductPhoto.test(product.image)&&'Fotografie produktu jsou graficky upravené. '}Fotka zepředu není ve zdroji k dispozici. Zobrazené varianty nepotvrzují skutečný sklad Wear the Rule.</p>
    </div></Panel>;
}
function Order({clear}: {clear:()=>void}) {
  const id=new URLSearchParams(location.search).get('id') || '';
  const claim=location.hash.slice(1);
  const query=useOrder(id,claim);
  const paid=query.data?.status==='paid';
  useEffect(()=>{if(paid)clear();},[paid,clear]);
  return <main className="order"><span className="order-symbol">{paid?<Check/>:<ShoppingBag/>}</span><p className="meta">WEAR THE RULE / OBJEDNÁVKA</p><h1>{!id||!claim||query.isError?'Objednávka nenalezena':paid?'Platba přijata':query.data?.status==='expired'?'Platba vypršela':'Ověřujeme platbu'}</h1>{paid&&<p>Číslo objednávky: {id}</p>}{query.data?.status==='pending'&&<p>Čekáme na potvrzení od Stripe. Platbu zatím neopakuj.</p>}<Link className="cta" href="/"><ArrowLeft size={17}/> ZPĚT DO OBCHODU</Link></main>;
}
const infoText={
  znacka:{title:'Wear the Rule',lines:['Streetwear s potiskem, který mluví za tebe. Grafická trička a mikiny pro dny, kdy nechceš nic vysvětlovat.']},
};
export default function Shop() {
  const [path,navigate]=useLocation();
  const [filter,setFilter]=useState<Filter>('vse');
  const [sizeFilter,setSizeFilter]=useState<Size|''>('');
  const [colorFilter,setColorFilter]=useState<Color|''>('');
  const [search,setSearch]=useState('');
  const [panel,setPanel]=useState<'cart'|'search'|'menu'|keyof typeof infoText|null>(()=>new URLSearchParams(location.search).has('kosik')?'cart':null);
  const [cart,setCart]=useState<Line[]>(readCart);
  const [cartMessage,setCartMessage]=useState('');
  const helpPage=Object.keys(infoPages).find(key=>`/${key}`===path) as InfoPage|undefined;
  const availability=useShop(panel==='cart'||Boolean(helpPage));
  const checkout=useCheckout();
  const activeCollection=collectionKeys.find(key=>path.split('/')[2]===key && path.startsWith('/kolekce/'));
  const collection=activeCollection ? collections[activeCollection] : undefined;
  const comingSoon=collection?.ids.length===0;
  const sectionPath=activeCollection ? `/kolekce/${activeCollection}` : '/';
  const productPath=(id:string)=>`${sectionPath==='/'?'':sectionPath}/produkt/${id}`;
  const item=path.includes('/produkt/')?productById(path.split('/produkt/')[1]):undefined;
  const isOrder=path==='/objednavka';
  const initialColor=item&&colorFilter&&shopVariant(item,colorFilter)?.available.length?colorFilter:'bila';
  useEffect(()=>{localStorage.setItem('wtr-cart',JSON.stringify(cart));},[cart]);
  const subtotal=cart.reduce((n,i)=>n+(productById(i.id)?.price??0)*i.quantity,0);
  const count=cart.reduce((n,i)=>n+i.quantity,0);
  const assortment=collection ? collection.ids.map(id=>productById(id)!).filter(Boolean) : products;
  const shown=assortment.filter(p=>(filter==='vse'||(filter==='novinky'?p.tag==='NOVINKA':p.kind===filter)) && colorCodes.some(c=>{const v=shopVariant(p,c);return (!colorFilter||c===colorFilter)&&v&&(sizeFilter?v.available.includes(sizeFilter):v.available.length>0);}));
  const found=products.filter(p=>`${p.name} ${p.print} ${p.kind==='tricka'?'tričko tričko trička':'mikina mikiny'}`.toLowerCase().includes(search.trim().toLowerCase()));
  function clearOptions(){setSizeFilter('');setColorFilter('');}
  function goCatalog(f:Filter='vse') { setFilter(f); clearOptions(); setPanel(null); if(path!=='/') {navigate('/'); requestAnimationFrame(()=>document.getElementById('kolekce')?.scrollIntoView());} else document.getElementById('kolekce')?.scrollIntoView({behavior:'smooth'}); }
  function openCart(){checkout.reset();setCartMessage('');setPanel('cart');}
  function change(id:string,size:Size,color:Color,amount:number) {
    checkout.reset(); setCartMessage('');
    if(amount>0 && (count>=30 || (cart.find(i=>i.id===id&&i.size===size&&i.color===color)?.quantity ?? 0)>=10)) {setCartMessage('Dosáhl/a jsi limitu množství v košíku.');return;}
    setCart(prev=>{const current=prev.find(i=>i.id===id&&i.size===size&&i.color===color); return current?prev.map(i=>i===current?{...i,quantity:i.quantity+amount}:i).filter(i=>i.quantity>0):[...prev,{id,size,color,quantity:1}];});
  }
  function browseCollection(){setPanel(null);setFilter('vse');clearOptions();window.scrollTo({top:0,behavior:'instant'});}
  function showProduct(p:Product) {setPanel(null);navigate(productPath(p.id));}
  function startPayment(){checkout.mutate({items:cart},{onSuccess:({url})=>{window.location.assign(url);}});}
  return <div className="store">
    <div className="announcement"><Asterisk size={14} strokeWidth={3}/> DOPRAVA PO ČR ZDARMA OD {freeDelivery.toLocaleString('cs-CZ')} KČ <Asterisk size={14} strokeWidth={3}/></div>
    <header className="site-header"><div className="header-inner"><button className="icon mobile-menu" aria-label="Otevřít menu" onClick={()=>setPanel('menu')}><Menu size={23}/></button><Link href="/" className="brand" aria-label="Wear the Rule, domů" onClick={()=>{setFilter('vse');clearOptions();window.scrollTo(0,0);}}><Wordmark header/></Link><nav className="main-nav" aria-label="Hlavní navigace"><Link href="/" onClick={browseCollection} aria-current={path==='/'?'page':undefined}>Úvod</Link>{collectionKeys.map(key=><Link key={key} href={`/kolekce/${key}`} onClick={browseCollection} aria-current={activeCollection===key?'page':undefined}>{collections[key].nav}</Link>)}<Link href="/kontakt" onClick={browseCollection} aria-current={path==='/kontakt'?'page':undefined}>Kontakt</Link></nav><div className="header-actions"><button className="icon" aria-label="Vyhledat" onClick={()=>setPanel('search')}><Search size={22}/></button><button className="icon cart-trigger" aria-label={`Košík, ${count} kusů`} onClick={openCart}><ShoppingBag size={21}/><span>{count}</span></button></div></div></header>
    {isOrder?<Order clear={()=>setCart(c=>c.length?[]:c)}/>:helpPage?<ShopInfo page={helpPage} preview={availability.data?.mode!=='live'}/>:<main>
      {!collection ? <><section className="hero" aria-label="Nová streetwear kolekce"><picture><img src={image('wtr-hero-natural-night')} alt="Postava v bílém tričku s potiskem Wear Your Own Rules nad nočním městem" fetchPriority="high"/></picture><div className="hero-shade"/><div className="hero-content"><h1><span>WEAR WHAT</span>{' '}<span>YOU <em>MEAN.</em></span></h1><p>Grafická trička a mikiny, co to řeknou za tebe.<br className="desktop-break"/> Žádný filtr. Žádná omluva.</p><button className="cta" onClick={()=>goCatalog()}>PROZKOUMAT KOLEKCI <ArrowUpRight size={19}/></button></div><div className="hero-index meta"><span>01 / 01</span><ArrowDown size={15}/></div></section>
      <section className="collection-picks shell" aria-label="Vyber si kolekci">{collectionKeys.map(key=>{
        const entry=collections[key];
        return <Link key={key} className="collection-card" href={`/kolekce/${key}`} onClick={browseCollection}>
          <img src={image(entry.photo)} alt="" loading="lazy"/>
          {entry.ids.length===0&&<span className="collection-status meta">PŘIPRAVUJEME</span>}
          <div><span className="meta">VYBER SI KOLEKCI</span><strong>{entry.title}</strong></div><span className="collection-arrow"><ArrowUpRight size={21}/></span>
        </Link>;
      })}</section></> : <section className={`collection-intro collection-intro--${activeCollection}`}>
        <img src={image(collection.photo)} alt="" fetchPriority="high"/>
        <div className="shell"><Link href="/" onClick={browseCollection}><ArrowLeft size={15}/> VŠECHNY KOLEKCE</Link><p className="meta">{comingSoon?'PŘIPRAVUJEME':'DROP 001 / UNISEX STREETWEAR'}</p><h1>{collection.title}<span>.</span></h1><p>{comingSoon?'Produkty v této kolekci zatím nejsou v prodeji.':'Výběr unisex triček a mikin s výraznými potisky.'}</p></div></section>}
      {!comingSoon&&<section className="catalog shell" id="kolekce"><div className="collection-label meta"><span/> DROP 001 / KOLEKCE</div><div className="catalog-head"><h2>{collection ? 'PRODUKTY' : 'PROZKOUMEJ KOLEKCI'}<span>.</span></h2><div className="filters" aria-label="Kategorie">{filters.map(f=><button key={f.id} aria-pressed={filter===f.id} onClick={()=>setFilter(f.id)}>{f.label}</button>)}</div></div><div className="variant-filters" aria-label="Filtry variant"><label>Velikost<select aria-label="Velikost" value={sizeFilter} onChange={e=>setSizeFilter(e.target.value as Size|'')}><option value="">Všechny velikosti</option>{sizes.map(size=><option key={size}>{size}</option>)}</select></label><label>Barva<select aria-label="Barva" value={colorFilter} onChange={e=>setColorFilter(e.target.value as Color|'')}><option value="">Všechny barvy</option>{colorCodes.map(c=><option key={c} value={c}>{colors[c].name}</option>)}</select></label>{(sizeFilter||colorFilter)&&<button onClick={clearOptions}>Vymazat filtry</button>}<span className="result-count" aria-live="polite">Počet produktů: {shown.length}</span></div>{!shown.length&&<p className="filter-empty">Pro tuhle kombinaci nemáme žádné produkty. Zkus změnit filtry.</p>}<div className="grid">{shown.map(p=><article className="product" key={p.id}><div className="photo"><Link href={productPath(p.id)} aria-label={`Detail: ${p.name}`}><img src={image(colorFilter?(shopVariant(p,colorFilter)?.photo??p.image):p.image)} alt={p.print} loading="lazy"/></Link>{p.tag&&<span className={`tag ${p.tag==='NOVINKA'?'new':''}`}>{p.tag}</span>}<button className="quick" onClick={()=>showProduct(p)} aria-label={`Vybrat velikost: ${p.name}`}><Plus size={20}/></button></div><div className="product-text"><div><Link href={productPath(p.id)}>{p.name}</Link><p>{p.kind==='tricka'?'Tričko':'Mikina'} / Unisex</p></div><strong>{price(p.price)}</strong></div></article>)}</div></section>}
      {!collection&&<section className="feature" aria-label="Kolekce"><div className="feature-content"><p className="meta">WEAR THE RULE / 001</p><h2>NECH MLUVIT<br/>POTISK<span>.</span></h2><button className="cta" onClick={()=>goCatalog('tricka')}>PROHLÉDNOUT TRIČKA <ArrowUpRight size={18}/></button></div><img src={image('wtr-printed-underpass')} alt="Dva lidé v podchodu v tričkách s potisky Don’t Party With Me a If I’m Too Much" loading="lazy"/></section>}
    </main>}
    <footer><div className="foot-main shell"><div><Link href="/" className="brand"><Wordmark/></Link><p>Streetwear bez filtru.</p><a className="footer-email" href={`mailto:${merchant.email}`}>{merchant.email}</a></div><div><button onClick={()=>goCatalog()}>Kolekce <ArrowUpRight size={15}/></button>{collectionKeys.map(key=><Link key={key} href={`/kolekce/${key}`} onClick={browseCollection}>{collections[key].title}<ArrowUpRight size={15}/></Link>)}<button onClick={()=>setPanel('znacka')}>O značce <ArrowUpRight size={15}/></button>{(Object.entries(infoPages) as [InfoPage,string][]).map(([id,title])=><Link href={`/${id}`} key={id} onClick={browseCollection}>{title}<ArrowUpRight size={15}/></Link>)}</div></div><div className="foot-bottom shell"><span>© {new Date().getFullYear()} WEAR THE RULE</span><span>CZ / CZK</span></div></footer>
    {item&&!panel&&<ProductPanel key={item.id} product={item} initialColor={initialColor} close={()=>navigate(sectionPath)} add={(p,s,c)=>{navigate(sectionPath);openCart();change(p.id,s,c,1);}}/>}
    {panel==='cart'&&<Panel title={`Košík (${count})`} close={()=>setPanel(null)}>{cart.length?<><div className="shipping-note"><Truck size={18}/>{subtotal>=freeDelivery?'Dopravu máš zdarma.':`Do dopravy zdarma chybí ${price(freeDelivery-subtotal)}.`}</div><div className="cart-items">{cart.map(i=>{const p=productById(i.id)!;return <div className="cart-item" key={`${i.id}-${i.color}-${i.size}`}><img src={image(variantPhoto(i))} alt=""/><div><strong>{p.name}</strong><p>Velikost {i.size} / {colors[i.color].name}</p><div className="quantity"><button aria-label={`Odebrat kus: ${p.name}`} onClick={()=>change(i.id,i.size,i.color,-1)}><Minus size={14}/></button><span>{i.quantity}</span><button aria-label={`Přidat kus: ${p.name}`} onClick={()=>change(i.id,i.size,i.color,1)}><Plus size={14}/></button></div></div><strong>{price(p.price*i.quantity)}</strong></div>;})}</div><div className="cart-total"><p><span>Mezisoučet</span><strong>{price(subtotal)}</strong></p><p><span>Doprava po ČR</span><span>{subtotal>=freeDelivery?'Zdarma':price(delivery)}</span></p><p className="sum"><span>Celkem</span><strong>{price(subtotal+(subtotal>=freeDelivery?0:delivery))}</strong></p>{availability.data?.mode==='test'&&<p className="payment-note"><CircleAlert size={16}/> Testovací platba – bez skutečné objednávky a stržení peněz.</p>}{(cartMessage||checkout.error)&&<p className="error" role="alert">{cartMessage||checkout.error?.message}</p>}<button className="cta full" onClick={startPayment} disabled={checkout.isPending||availability.isLoading||!availability.data||availability.data.mode==='offline'}>{checkout.isPending?'OTEVÍRÁM PLATBU…':availability.isLoading?'OVĚŘUJI PLATBY…':!availability.data||availability.data.mode==='offline'?'PLATBY ZATÍM NEJSOU AKTIVNÍ':'POKRAČOVAT K PLATBĚ'} <ArrowRight size={18}/></button><p className="payment-note"><ShieldCheck size={16}/> Zabezpečená platba přes Stripe</p></div></>:<div className="empty"><ShoppingBag size={41}/><h3>Košík je prázdný.</h3><button className="cta" onClick={()=>goCatalog()}>PROZKOUMAT KOLEKCI <ArrowRight size={18}/></button></div>}</Panel>}
    {panel==='search'&&<Panel title="Vyhledávání" close={()=>setPanel(null)}><div className="search-box"><Search size={20}/><input aria-label="Hledat v katalogu" autoFocus placeholder="Hledej podle názvu nebo potisku" value={search} onChange={e=>setSearch(e.target.value)}/>{search&&<button className="icon" onClick={()=>setSearch('')} aria-label="Vymazat hledání"><X size={16}/></button>}</div><div className="search-results"><p className="meta">{search.trim()?`VÝSLEDKY (${found.length})`:'PRODUKTY'}</p>{found.length?found.map(p=><button key={p.id} onClick={()=>showProduct(p)}><img src={image(p.image)} alt=""/><span><strong>{p.name}</strong><small>{price(p.price)}</small></span><ChevronRight size={17}/></button>):<p>Nic jsme nenašli. Zkus jiný výraz.</p>}</div></Panel>}
    {panel==='menu'&&<Panel title="Menu" close={()=>setPanel(null)}><div className="mobile-links"><Link href="/" onClick={browseCollection}>Úvod<ArrowDownRight size={24}/></Link>{collectionKeys.map(key=><Link key={key} href={`/kolekce/${key}`} onClick={browseCollection}>{collections[key].title}<ArrowDownRight size={24}/></Link>)}{filters.filter(f=>f.id==='tricka'||f.id==='mikiny').map(f=><button key={f.id} onClick={()=>goCatalog(f.id)}>{f.label}<ArrowDownRight size={24}/></button>)}<Link href="/kontakt" onClick={browseCollection}>Kontakt<ArrowDownRight size={24}/></Link></div></Panel>}
    {panel==='znacka'&&<Panel title={infoText[panel].title} close={()=>setPanel(null)}><div className="info-copy">{infoText[panel].lines.map(line=><p key={line}>{line}</p>)}</div></Panel>}
  </div>;
}
