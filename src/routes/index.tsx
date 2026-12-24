import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, Glasses, ShieldCheck, Sparkles, MessageCircle, Phone, Menu, Pause, Play, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import hero from '../../public/assets/hero.asset.json';
import classic from '../../public/assets/classic.asset.json';
import round from '../../public/assets/round.asset.json';
import tortoise from '../../public/assets/tortoise.asset.json';
import aviator from '../../public/assets/aviator.asset.json';
import loop from '../../public/assets/loop.asset.json';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { PrescriptionForm } from '@/components/PrescriptionForm';

const products = [
  { name: 'The Everyday Classic', type: 'Eyeglasses', detail: 'Black acetate · Rectangular', image: classic.url, tag: 'EVERYDAY ESSENTIAL', description: 'A clean, confident silhouette that goes with everything. Explore this classic style with our team and find a frame that fits you.' },
  { name: 'The Modern Round', type: 'Eyeglasses', detail: 'Champagne metal · Round', image: round.url, tag: 'LIGHT & TIMELESS', description: 'Understated metal frames with a rounded profile. Ask our team about similar styles, lens options, and the right fit.' },
  { name: 'The Weekend Edit', type: 'Sunglasses', detail: 'Tortoiseshell acetate · Square', image: tortoise.url, tag: 'SUN-READY STYLE', description: 'Warm tortoiseshell tones and a bold everyday shape. Contact the shop to discover available sunglasses and lens options.' },
  { name: 'The Signature Aviator', type: 'Sunglasses', detail: 'Silver metal · Aviator', image: aviator.url, tag: 'AN ICON, REIMAGINED', description: 'An enduring aviator silhouette with a refined metal finish. Our team can help you explore available styles in store.' },
];
const whatsapp = (name?: string) => `https://wa.me/923324185663?text=${encodeURIComponent(name ? `Hello Qureshi Optics! I am interested in ${name}. Could you share available frames and prices?` : 'Hello Qureshi Optics! I would like to know more about your eyewear collection.')}`;
export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): { category?: string } => typeof search['category'] === 'string' ? { category: search['category'] } : {},
  head: () => ({ meta: [{ title: 'Qureshi Optics — See clearly. Look exceptional.' }, { name: 'description', content: 'Discover eyewear for your everyday at Qureshi Optics. Browse timeless eyeglasses and sunglasses, and speak with our team to find your perfect fit.' }, { property: 'og:title', content: 'Qureshi Optics — Eyewear for your everyday' }, { property: 'og:description', content: 'A fresh perspective on timeless eyewear. Explore the collection and contact Qureshi Optics.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Index,
});
function Index() {
  const { category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [selected, setSelected] = useState<(typeof products)[number] | null>(null);
  const [menu, setMenu] = useState(false);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => { setReady(true); if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPaused(true); video.current?.pause(); } }, []);
  const current = category === 'Eyeglasses' || category === 'Sunglasses' ? category : 'All frames';
  const visible = products.filter(p => current === 'All frames' || p.type === current);
  const choose = (value: string) => { void navigate({ to: '/', search: value === 'All frames' ? {} : { category: value }, resetScroll: false }); };
  const jump = (value: string) => { choose(value); setMenu(false); document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }); };
  const toggleVideo = () => { if (paused) void video.current?.play(); else video.current?.pause(); setPaused(!paused); };
  return <>
    <div className="announcement">A fresh perspective on everyday eyewear <span>—</span> <a href="#collection">Discover your next pair <ArrowUpRight size={12} /></a></div>
    <header className="site-header">
      <a className="wordmark" href="#" aria-label="Qureshi Optics home"><Glasses strokeWidth={1.4} size={39} /><span>QURESHI<span className="wordmark-small">O P T I C S</span></span></a>
      <nav className={menu ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation"><button onClick={() => jump('Eyeglasses')}>Eyeglasses</button><button onClick={() => jump('Sunglasses')}>Sunglasses</button><a href="#our-story" onClick={() => setMenu(false)}>Our story</a><a href="#contact" onClick={() => setMenu(false)}>Contact us</a></nav>
      <a className="header-contact" href={whatsapp()} target="_blank" rel="noreferrer">Let’s talk eyewear <ArrowUpRight size={16} /></a>
      <button className="mobile-menu" aria-label="Toggle navigation" aria-expanded={menu} onClick={() => setMenu(!menu)}><Menu /></button>
    </header>
    <main>
      <section className="hero" aria-label="Discover Qureshi Optics">
        <img className="hero-image" src={hero.url} alt="Editorial portrait of a man wearing classic black eyeglasses" fetchPriority="high" />
        <video ref={video} src={loop.url} className="hero-video" poster={hero.url} autoPlay={!paused} muted loop playsInline preload="none" aria-label="Eyewear campaign video" />
        <div className="hero-shade" />
        <div className="hero-copy"><span className="eyebrow">A NEW WAY TO SEE</span><h1>See clearly.<br />Look <em>exceptional.</em></h1><p>Thoughtfully chosen eyewear.<br />For every face. For every day.</p><a className="button button-light" href="#collection">Explore the collection <ArrowUpRight size={18} /></a><div className="hero-footnote"><span /> Your perspective. Your signature.</div></div>
        <div className="hero-bottom"><span>TIMELESS FRAMES. A FRESH PERSPECTIVE.</span><button onClick={toggleVideo} aria-label={paused ? 'Play background video' : 'Pause background video'}>{paused ? <Play size={14} /> : <Pause size={14} />}</button></div>
      </section>
      <div className="benefits"><div><Glasses size={24} strokeWidth={1.5} /><span>Frames for every face</span></div><div><Sparkles size={23} strokeWidth={1.5} /><span>Style meets everyday comfort</span></div><div><ShieldCheck size={23} strokeWidth={1.5} /><span>Personal attention, always</span></div><div><MessageCircle size={23} strokeWidth={1.5} /><a href={whatsapp()} target="_blank" rel="noreferrer">Just a message away</a></div></div>
      <section className="collection section-wrap" id="collection">
        <div className="section-heading"><div><span className="eyebrow">FIND YOUR SIGNATURE</span><h2>Good frames. Great impressions.</h2></div><p>From your first meeting to your last coffee.<br />Discover a look that feels like you.</p></div>
        <div className="collection-bar"><div className="filters" aria-label="Collection filters">{['All frames', 'Eyeglasses', 'Sunglasses'].map(c => <button key={c} className={current === c ? 'active' : ''} aria-pressed={current === c} onClick={() => choose(c)}>{c}</button>)}</div><span className="collection-note">THE QURESHI EDIT <span>—</span> {visible.length} STYLES</span></div>
        <div className="product-grid">{visible.map(p => <button className="product-card" key={p.name} onClick={() => setSelected(p)} aria-label={`Explore ${p.name}`}><div className="product-image"><span className="product-tag">{p.tag}</span><img src={p.image} alt={p.name} loading="lazy" /><span className="product-arrow"><ArrowUpRight size={19} /></span></div><div className="product-info"><span className="product-type">{p.type}</span><h3>{p.name}</h3><p>{p.detail}</p><span className="availability">Explore in store <ArrowRight size={13} /></span></div></button>)}</div>
        <div className="collection-footer"><p>A little inspiration for your next pair. Ask us about current styles and availability.</p><a href={whatsapp()} target="_blank" rel="noreferrer">Find your perfect fit <ArrowUpRight size={15} /></a></div>
      </section>
      <section className="story section-wrap" id="our-story"><div className="story-image"><img src={classic.url} loading="lazy" alt="The detail of a classic black acetate frame" /><span>LESS, BUT BETTER.</span></div><div className="story-copy"><span className="eyebrow">YOUR NEIGHBOURHOOD OPTICAL SHOP</span><h2>A better view.<br />A personal touch.</h2><p>At Qureshi Optics, finding your next pair is personal. We believe great eyewear should feel as good as it looks — and choosing it should be simple.</p><p>Whether you love a timeless classic or something a little bolder, let’s find a frame that feels right for you.</p><a className="text-link" href={whatsapp()} target="_blank" rel="noreferrer">Get to know your next pair <ArrowUpRight size={17} /></a></div></section>
      <section className="contact" id="contact"><div><span className="eyebrow">LET’S FIND YOUR PERFECT PAIR</span><h2>Your next look starts<br />with a conversation.</h2><p>Questions about frames, lenses, or availability?<br />We’re here to help you see your options.</p></div><div className="contact-actions"><a className="button button-light" href={whatsapp()} target="_blank" rel="noreferrer"><MessageCircle size={19} /> Chat on WhatsApp <ArrowUpRight size={18} /></a><a className="phone-link" href="tel:+923324185663"><Phone size={15} /> 0332 4185663</a><span>Personal advice. No pressure.</span></div></section>
    </main>
    <footer><a className="wordmark" href="#"><Glasses strokeWidth={1.4} size={34} /><span>QURESHI<span className="wordmark-small">O P T I C S</span></span></a><p>Clear vision. Individual style.</p><span>© 2026 Qureshi Optics</span></footer>
    {ready && <a className="floating-contact" href={whatsapp()} target="_blank" rel="noreferrer" aria-label="Message Qureshi Optics on WhatsApp"><MessageCircle size={23} /></a>}
    <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent className="product-dialog">{selected && <><img src={selected.image} alt={selected.name} /><span className="eyebrow">{selected.type}</span><DialogTitle>{selected.name}</DialogTitle><DialogDescription>{selected.description}</DialogDescription><Tabs defaultValue="details"><TabsList className="w-full"><TabsTrigger value="details" className="flex-1">Frame details</TabsTrigger><TabsTrigger value="prescription" className="flex-1">Your prescription</TabsTrigger></TabsList><TabsContent value="details"><p className="dialog-detail"><Check size={15} /> {selected.detail}</p><p className="dialog-note">Illustrative style. Contact us for actual stock and pricing.</p><a className="button button-dark" href={whatsapp(selected.name)} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Ask about this style <ArrowUpRight size={17} /></a></TabsContent><TabsContent value="prescription"><PrescriptionForm key={selected.name} product={selected.name} /></TabsContent></Tabs></>}</DialogContent></Dialog>
  </>;
}
