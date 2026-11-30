import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'wouter';
import { delivery, freeDelivery } from '../../shared/catalog';

export const merchant = { name:'JTSP s.r.o.', id:'24904368', address:'Kolbenova 1032/5h, Vysočany, 190 00 Praha 9', email:'tereza@weartherule.cz' };
export const infoPages = {'kontakt':'Kontakt','doprava-a-platba':'Doprava a platba','vraceni-a-reklamace':'Vrácení a reklamace'} as const;
export type InfoPage = keyof typeof infoPages;
const mail = (subject?:string)=>`mailto:${merchant.email}${subject?`?subject=${encodeURIComponent(subject)}`:''}`;
export function ShopInfo({page,preview}: {page:InfoPage;preview:boolean}) {
  return <main className="help-page shell">
    <Link className="help-back" href="/" onClick={()=>window.scrollTo({top:0,behavior:'instant'})}><ArrowLeft size={16}/> ZPĚT DO OBCHODU</Link>
    <p className="meta">WEAR THE RULE / ZÁKAZNICKÁ PÉČE</p><h1>{infoPages[page]}<span>.</span></h1>
    {page==='kontakt'?<section><h2>Napiš nám</h2><p>Dotazy k velikostem, objednávkám i vrácení řešíme na e-mailu <a href={mail()}>{merchant.email}</a>.</p><h2>Provozovatel</h2><address>{merchant.name}<br/>IČO: {merchant.id}<br/>{merchant.address}</address><p>Adresa je sídlem společnosti; není uvedena jako prodejna ani potvrzené místo pro vrácení balíků.</p></section>:
    page==='doprava-a-platba'?<section><h2>Doručení po Česku</h2><p>Doprava stojí {delivery} Kč. U objednávky od {freeDelivery.toLocaleString('cs-CZ')} Kč je zdarma.</p><p>{preview?'Dopravce a obvyklou dobu doručení ještě potvrzujeme. Tento náhled neslouží k odeslání skutečné objednávky.':'Podrobnosti k přepravě a termínu doručení jsou součástí informací před nákupem.'}</p><h2>Platba kartou</h2><p>Platba probíhá na zabezpečené stránce Stripe. Před zaplacením uvidíš celkovou cenu včetně dopravy.</p></section>:
    <section><h2>Jak odstoupit od smlouvy</h2><p>Při běžném spotřebitelském nákupu přes internet můžeš od smlouvy zpravidla odstoupit do 14 dnů od převzetí zboží, pokud se neuplatní zákonná výjimka.</p><ol><li>Pošli jednoznačné oznámení o odstoupení na <a href={mail('Odstoupení od smlouvy — Wear the Rule')}>{merchant.email}</a>. Připoj číslo objednávky a zboží, kterého se odstoupení týká. Lze použít i <a href="https://coi.gov.cz/userdata/files/dokumenty-ke-stazeni/odstoupeni-od-smlouvy-formular.docx">vzorový formulář ČOI</a>.</li><li>Zboží odešli nejpozději do 14 dnů od odstoupení. Adresu pro zaslání si ověř u provozovatele; sídlo není potvrzené místo příjmu vratek.</li></ol><h2>Reklamace</h2><p>Pokud má zboží vadu, napiš nám na <a href={mail('Reklamace — Wear the Rule')}>{merchant.email}</a>. Uveď číslo objednávky, popis vady a případně přilož fotku. Oznámení o reklamaci není totéž co odstoupení bez udání důvodu.</p></section>}
    <nav aria-label="Zákaznická péče">{(Object.entries(infoPages) as [InfoPage,string][]).filter(([id])=>id!==page).map(([id,title])=><Link key={id} href={`/${id}`} onClick={()=>window.scrollTo({top:0,behavior:'instant'})}>{title}<ArrowUpRight size={15}/></Link>)}</nav>
  </main>;
}
