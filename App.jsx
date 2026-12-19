import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  ArrowUpRight, Menu, X, Mail, MapPin, Download, BookOpen, FlaskConical,
  GraduationCap, Award, BriefcaseBusiness, FileText, ExternalLink, LogIn,
  LogOut, Plus, Trash2, UploadCloud, Search, ShieldCheck, Globe2, Linkedin,
  Microscope, ChevronRight
} from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const profile = {
  name: 'Dr. Megbar Wondie Birhan',
  role: 'Associate Professor of Atmospheric Physics',
  institution: 'Debre Markos University, Ethiopia',
  intro: 'Advancing atmospheric science, climate resilience and data-driven solutions through research, education and collaboration.',
  about: 'Dr. Megbar Wondie Birhan is an atmospheric scientist whose work focuses on atmospheric physics, weather and climate processes, drought early warning, climate services, and the application of artificial intelligence to environmental challenges. He combines academic research, postgraduate supervision, project leadership and research-to-impact partnerships.',
  email: '',
  orcid: 'https://orcid.org/0000-0002-7061-6738',
  scholar: 'https://scholar.google.com/',
  linkedin: 'https://www.linkedin.com/in/megbar-wondie-phd-029925329/',
  cv: ''
};

const navItems = [
  ['About','about'], ['Research','research'], ['Experience','experience'],
  ['Publications','publications'], ['Certificates','certificates'], ['Contact','contact']
];

function useData(table) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  useEffect(() => {
    let alive = true;
    if (!supabase) { setLoading(false); return; }
    supabase.from(table).select('*').then(({ data, error }) => {
      if (alive) { if (!error && data) setRows(data); setLoading(false); }
    });
    return () => { alive = false; };
  }, [table]);
  return { rows, loading, setRows };
}
const pick = (obj, keys, fallback='') => {
  for (const k of keys) if (obj?.[k] !== undefined && obj?.[k] !== null && obj?.[k] !== '') return obj[k];
  return fallback;
};
const prettyDate = value => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString('en', {year:'numeric', month:'short'});
};

function SectionHeading({eyebrow, title, text}) {
  return <div className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{text && <p>{text}</p>}</div>;
}

function App() {
  const [active, setActive] = useState('about');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [notice, setNotice] = useState('');
  const {rows: education} = useData('education');
  const {rows: experience} = useData('experience');
  const {rows: research} = useData('research_projects');
  const {rows: publications} = useData('publications');
  const {rows: certificates, setRows:setCertificates} = useData('certificates');
  const {rows: grants} = useData('grants');
  const {rows: awards} = useData('awards');

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    async function check() {
      if (!session?.user?.id || !supabase) { setIsAdmin(false); return; }
      const {data, error} = await supabase.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle();
      if (active) setIsAdmin(Boolean(data && !error));
    }
    check();
    return () => { active = false; };
  }, [session]);

  const publicCertificates = useMemo(() => certificates.filter(c => c.is_public !== false), [certificates]);
  const scrollTo = id => {
    setActive(id); setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({behavior:'smooth', block:'start'});
  };

  return <>
    <header className="topbar">
      <a className="brand" href="#top" onClick={e=>{e.preventDefault();scrollTo('top')}}>
        <span className="brand-mark">MWB</span><span><b>MEGBAR WONDIE BIRHAN</b><small>ACADEMIC PORTFOLIO</small></span>
      </a>
      <nav className={mobileOpen?'nav open':'nav'}>
        {navItems.map(([label,id])=><button key={id} className={active===id?'nav-link selected':'nav-link'} onClick={()=>scrollTo(id)}>{label}</button>)}
        <button className="admin-nav" onClick={()=>setAdminOpen(true)}><LogIn size={15}/> Admin</button>
      </nav>
      <button className="menu-toggle" aria-label="Toggle menu" onClick={()=>setMobileOpen(!mobileOpen)}>{mobileOpen?<X/>:<Menu/>}</button>
    </header>

    <main id="top">
      <section className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow light">ACADEMIC PROFILE · ATMOSPHERIC SCIENCE</span>
            <h1>Researching the atmosphere.<br/><em>Advancing resilience.</em></h1>
            <p className="hero-lead">{profile.intro}</p>
            <div className="hero-meta"><span><MapPin size={16}/> {profile.institution}</span><span><Globe2 size={16}/> Ethiopia</span></div>
            <div className="hero-actions">
              <button className="button gold" onClick={()=>scrollTo('research')}>Explore my research <ArrowUpRight size={17}/></button>
              <button className="button outline-light" onClick={()=>scrollTo('contact')}>Get in touch</button>
            </div>
          </div>
          <div className="hero-portrait">
            <div className="portrait-frame"><div className="portrait-placeholder"><span>MWB</span><small>ACADEMIC PROFILE</small></div></div>
            <div className="portrait-caption"><b>Dr. Megbar Wondie Birhan</b><span>PhD · Atmospheric Physics</span></div>
          </div>
        </div>
        <div className="hero-bottom"><span>DEBRE MARKOS UNIVERSITY</span><span>RESEARCH · TEACHING · INNOVATION</span></div>
      </section>

      <section className="intro-strip">
        <div><span className="eyebrow">MY ACADEMIC COMMITMENT</span><h2>Connecting scientific knowledge<br/>with real-world challenges.</h2></div>
        <p>From weather and climate research to AI-enabled early warning systems, my work aims to strengthen scientific capacity and support evidence-based decisions for resilient communities.</p>
      </section>

      <section className="section" id="about">
        <SectionHeading eyebrow="01 / ABOUT" title="A researcher, educator and collaborator" text="An academic journey grounded in atmospheric physics and applied environmental research."/>
        <div className="about-grid">
          <div className="about-main"><p className="large-copy">{profile.about}</p><p>My academic interests span weather radar physics, climate variability, drought monitoring and prediction, remote sensing, hydrometeorology, and machine learning for climate applications.</p>
            <div className="social-links"><a href={profile.orcid} target="_blank" rel="noreferrer">ORCID <ExternalLink size={14}/></a><a href={profile.scholar} target="_blank" rel="noreferrer">Google Scholar <ExternalLink size={14}/></a><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <ExternalLink size={14}/></a></div>
          </div>
          <aside className="profile-card"><span className="eyebrow">CURRENT APPOINTMENT</span><GraduationCap size={27}/><h3>{profile.role}</h3><p>{profile.institution}</p><div className="card-rule"></div><span className="eyebrow">RESEARCH THEMES</span><div className="tag-list">{['Atmospheric Physics','Climate Science','Weather Radar','AI & Early Warning','Hydrology','Remote Sensing'].map(t=><span key={t}>{t}</span>)}</div></aside>
        </div>
      </section>

      <section className="dark-section" id="research">
        <div className="section dark-inner">
          <SectionHeading eyebrow="02 / RESEARCH" title="Science for a changing climate" text="Research interests that bring together atmospheric observation, climate data, modelling and decision support."/>
          <div className="research-grid">
            {[
              [<Globe2/>,'Atmospheric & Climate Science','Atmospheric dynamics, climate variability, hydroclimatic extremes and climate change.'],
              [<Microscope/>,'Weather Radar & Remote Sensing','Radar meteorology, satellite products, precipitation estimation and environmental observation.'],
              [<FlaskConical/>,'AI & Climate Services','Machine learning, drought prediction, early warning and climate-informed decision support.'],
              [<BookOpen/>,'Hydrology & Watershed Science','Hydroclimate interactions, watershed processes, water resources and climate resilience.']
            ].map(([icon,title,desc])=><article className="research-card" key={title}><div className="research-icon">{icon}</div><h3>{title}</h3><p>{desc}</p><span className="card-index">RESEARCH AREA</span></article>)}
          </div>
          {research.length>0 && <div className="data-list"><h3>Selected research projects</h3>{research.map((r,i)=><article className="data-row" key={r.id||i}><div><b>{pick(r,['title','project_title','name'],'Research project')}</b><p>{pick(r,['description','summary','role'],'')}</p></div><span>{pick(r,['period','year','start_date'],'')}</span></article>)}</div>}
        </div>
      </section>

      <section className="section" id="experience">
        <SectionHeading eyebrow="03 / EXPERIENCE" title="Academic and professional experience"/>
        <div className="timeline">
          {experience.length ? experience.map((x,i)=><article className="timeline-item" key={x.id||i}><div className="timeline-date">{pick(x,['period','date_range','start_date','year'],'')}</div><div><h3>{pick(x,['position','title','role'],'Professional appointment')}</h3><b>{pick(x,['institution','organization','employer'],'')}</b><p>{pick(x,['description','responsibilities','details'],'')}</p></div></article>) :
          <article className="timeline-item"><div className="timeline-date">2024 – PRESENT</div><div><h3>Associate Professor of Atmospheric Physics</h3><b>Debre Markos University</b><p>Academic leadership, teaching, research, postgraduate supervision and research collaboration.</p></div></article>}
          <article className="timeline-item"><div className="timeline-date">2021 – 2023</div><div><h3>Director</h3><b>Choke Mountain Watershed Research and Development Project Directorate</b><p>Leadership and coordination of interdisciplinary watershed research and development activities.</p></div></article>
        </div>
        {education.length>0 && <div className="education-block"><h3>Education</h3><div className="education-grid">{education.map((e,i)=><div className="education-card" key={e.id||i}><GraduationCap/><b>{pick(e,['qualification','degree','title'],'Qualification')}</b><span>{pick(e,['field','discipline'],'')}</span><small>{pick(e,['institution','university'],'')} · {pick(e,['year_completed','year'],'')}</small></div>)}</div></div>}
      </section>

      <section className="soft-section" id="publications"><div className="section">
        <SectionHeading eyebrow="04 / SCHOLARSHIP" title="Publications and scholarly contributions" text="Selected peer-reviewed research and academic contributions."/>
        {publications.length ? <div className="publication-list">{publications.map((p,i)=><article className="publication" key={p.id||i}><span className="pub-number">{String(i+1).padStart(2,'0')}</span><div><h3>{pick(p,['title','publication_title'],'Publication title')}</h3><p>{pick(p,['authors','journal','publication_type'],'')}{pick(p,['year','publication_year'],'') ? ` · ${pick(p,['year','publication_year'],'')}`:''}</p>{pick(p,['doi','url','link'],'') && <a href={pick(p,['doi','url','link'],'')} target="_blank" rel="noreferrer">View publication <ArrowUpRight size={14}/></a>}</div></article>)}</div> :
        <div className="empty-state"><BookOpen/><p>Publication records will appear here when added through the academic database.</p></div>}
        {grants.length>0 && <div className="mini-records"><h3>Research grants and projects</h3>{grants.map((g,i)=><div key={g.id||i}><b>{pick(g,['title','project_title','name'],'Research grant')}</b><span>{pick(g,['funder','funding_organization','period','year'],'')}</span></div>)}</div>}
        {awards.length>0 && <div className="mini-records"><h3>Awards and recognition</h3>{awards.map((a,i)=><div key={a.id||i}><b>{pick(a,['title','name'],'Award')}</b><span>{pick(a,['organization','year'],'')}</span></div>)}</div>}
      </div></section>

      <section className="section" id="certificates">
        <SectionHeading eyebrow="05 / PROFESSIONAL DEVELOPMENT" title="Certificates and training" text="A curated record of academic training, professional development and technical capacity building."/>
        <CertificateGallery certificates={publicCertificates}/>
      </section>

      <section className="contact-section" id="contact"><div className="section contact-inner">
        <div><span className="eyebrow light">06 / CONTACT</span><h2>Let’s build knowledge<br/><em>and create impact.</em></h2><p>For academic collaboration, research partnerships, postgraduate opportunities and professional inquiries.</p></div>
        <div className="contact-card"><span className="eyebrow">CONNECT</span><a href={profile.orcid} target="_blank" rel="noreferrer"><Globe2/> ORCID profile <ArrowUpRight/></a><a href={profile.linkedin} target="_blank" rel="noreferrer"><Linkedin/> LinkedIn <ArrowUpRight/></a><div className="contact-note"><MapPin/> Debre Markos University, Ethiopia</div><button className="button gold" onClick={()=>window.open(profile.scholar,'_blank')}>Academic profile <ArrowUpRight size={16}/></button></div>
      </div></section>
    </main>

    <footer className="footer"><a className="brand footer-brand" href="#top"><span className="brand-mark">MWB</span><span><b>MEGBAR WONDIE BIRHAN</b><small>ACADEMIC PORTFOLIO</small></span></a><span>© {new Date().getFullYear()} · Academic portfolio</span><button onClick={()=>setAdminOpen(true)}>Administration</button></footer>

    {adminOpen && <AdminModal onClose={()=>setAdminOpen(false)} session={session} isAdmin={isAdmin} onCertificates={setCertificates} onNotice={setNotice}/>}
    {notice && <div className="toast" role="status">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
  </>;
}

function CertificateGallery({certificates}) {
  const [query,setQuery] = useState('');
  const filtered = certificates.filter(c => `${c.title||''} ${c.issuing_organization||''} ${c.description||''}`.toLowerCase().includes(query.toLowerCase()));
  return <><div className="certificate-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search certificates or training..."/></div><span>{filtered.length} records</span></div>
    {filtered.length ? <div className="certificate-grid">{filtered.map((c,i)=><article className="certificate-card" key={c.id||i}><div className="certificate-top"><Award/><span>{prettyDate(c.issue_date)}</span></div><h3>{c.title}</h3><p>{c.issuing_organization}</p>{c.description && <small>{c.description}</small>}{c.certificate_file && <a className="certificate-link" href={c.certificate_file} target="_blank" rel="noreferrer">View certificate <Download size={15}/></a>}</article>)}</div> :
    <div className="empty-state"><Award/><p>No public certificates have been added yet. The certificate library will populate as records are entered by the administrator.</p></div>}
  </>;
}

function AdminModal({onClose,session,isAdmin,onCertificates,onNotice}) {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [title,setTitle] = useState('');
  const [organization,setOrganization] = useState('');
  const [issueDate,setIssueDate] = useState('');
  const [description,setDescription] = useState('');
  const [file,setFile] = useState(null);
  const [busy,setBusy] = useState(false);
  const [records,setRecords] = useState([]);
  const [error,setError] = useState('');
  useEffect(()=>{ if(isAdmin) load(); },[isAdmin]);
  async function load() {
    const {data,error} = await supabase.from('certificates').select('*').order('issue_date',{ascending:false});
    if(error) setError(error.message); else {setRecords(data||[]);onCertificates(data||[]);}
  }
  async function signIn(e) {
    e.preventDefault(); setBusy(true);setError('');
    const {error} = await supabase.auth.signInWithPassword({email,password});
    setBusy(false);if(error)setError(error.message);
  }
  async function addCertificate(e) {
    e.preventDefault();if(!supabase)return;
    setBusy(true);setError('');
    try {
      let certificate_file = '';
      if(file) {
        const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'-')}`;
        const {error:uploadError} = await supabase.storage.from('certificates').upload(safeName,file,{upsert:false});
        if(uploadError) throw uploadError;
        const {data} = supabase.storage.from('certificates').getPublicUrl(safeName);
        certificate_file = data.publicUrl;
      }
      const {error:insertError} = await supabase.from('certificates').insert([{
        title, issuing_organization:organization, issue_date:issueDate||null,
        description, certificate_file, is_public:true
      }]);
      if(insertError) throw insertError;
      setTitle('');setOrganization('');setIssueDate('');setDescription('');setFile(null);
      await load();onNotice('Certificate added successfully.');
    } catch(err) {setError(err.message||'Unable to save certificate.');}
    setBusy(false);
  }
  async function remove(id) {
    if(!confirm('Delete this certificate record?'))return;
    const {error} = await supabase.from('certificates').delete().eq('id',id);
    if(error)setError(error.message);else{await load();onNotice('Certificate record deleted.');}
  }
  async function signOut(){await supabase.auth.signOut();}
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="admin-modal">
    <div className="modal-head"><div><span className="eyebrow">PRIVATE AREA</span><h2>Website administration</h2></div><button className="icon-button" onClick={onClose}><X/></button></div>
    {!supabase ? <div className="setup-warning"><ShieldCheck/><h3>Database connection is not configured</h3><p>Add your Supabase project URL and publishable key to the Vercel environment variables to activate the administration panel.</p></div> :
    !session ? <form className="admin-form" onSubmit={signIn}><p>Sign in with your authorized administrator account.</p><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<p className="error">{error}</p>}<button className="button navy" disabled={busy}>{busy?'Signing in…':'Sign in securely'} <LogIn size={16}/></button></form> :
    !isAdmin ? <div className="setup-warning"><ShieldCheck/><h3>Administrator access required</h3><p>Your account is signed in but is not listed in the <code>admin_users</code> table.</p><button className="button navy" onClick={signOut}>Sign out <LogOut size={16}/></button></div> :
    <div className="admin-content"><div className="admin-status"><span><ShieldCheck size={16}/> Administrator access verified</span><button onClick={signOut}>Sign out <LogOut size={14}/></button></div>
      <form className="admin-form" onSubmit={addCertificate}><h3><Plus size={18}/> Add a certificate</h3><label>Certificate title<input required value={title} onChange={e=>setTitle(e.target.value)}/></label><label>Issuing organization<input required value={organization} onChange={e=>setOrganization(e.target.value)}/></label><label>Issue date<input type="date" value={issueDate} onChange={e=>setIssueDate(e.target.value)}/></label><label>Description<textarea rows="3" value={description} onChange={e=>setDescription(e.target.value)}/></label><label className="file-input"><UploadCloud/> Upload PDF or image<input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e=>setFile(e.target.files?.[0]||null)}/>{file&&<small>{file.name}</small>}</label>{error&&<p className="error">{error}</p>}<button className="button navy" disabled={busy}>{busy?'Saving…':'Save certificate'} <Plus size={16}/></button></form>
      <div className="admin-records"><h3>Existing certificates ({records.length})</h3>{records.map(r=><div className="admin-record" key={r.id}><span><b>{r.title}</b><small>{r.issuing_organization}</small></span><button aria-label="Delete certificate" onClick={()=>remove(r.id)}><Trash2 size={16}/></button></div>)}</div>
    </div>}
    <p className="modal-footnote">Never share your Supabase service-role key. This website uses only the public publishable key and database security policies.</p>
  </div></div>;
}

export default App;
