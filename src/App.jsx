
import React, { useEffect, useState } from "react";
import profilePhoto from "../megbar-profile.jpg";
import { createClient } from "@supabase/supabase-js";
import {
  User, BookOpen, Briefcase, Award, FolderOpen, FileText,
  GraduationCap, LogIn, LogOut, Upload, Trash2, Mail,
  ExternalLink, Menu, X, ShieldCheck
} from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

const supabase =
  SUPABASE_URL && SUPABASE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;


const profile = {
  name: "MEGBAR WONDIE BIRHAN",
  degree: "PhD",
  title: "Associate Professor of Atmospheric Physics",
  institution: "Debre Markos University, Ethiopia",
 photo: profilePhoto,
  orcid: "https://orcid.org/0000-0002-7061-6738",
  linkedin: "https://www.linkedin.com/in/megbar-wondie-phd-029925329/",
  research: [
    "Atmospheric Physics and Climate Science",
    "Climate Change and Climate Variability",
    "Weather Radar and Remote Sensing",
    "Drought Prediction and Early Warning Systems",
    "Artificial Intelligence and Machine Learning",
    "Hydrometeorology and Watershed Science"
  ]
};


const sections = [
  { id: "about", label: "About", icon: User },
  { id: "academic", label: "Academic Profile", icon: GraduationCap },
  { id: "research", label: "Research", icon: BookOpen },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "publications", label: "Publications", icon: FileText }
];

function SectionTitle({ icon: Icon, children }) {
  return (
    <h2 style={styles.sectionTitle}>
      <Icon size={23} />
      {children}
    </h2>
  );
}

function DataList({ rows, emptyText }) {
  if (!rows?.length) {
    return <p style={styles.muted}>{emptyText || "Information will be displayed here."}</p>;
  }

  return (
    <div style={styles.dataGrid}>
      {rows.map((item, index) => (
        <article key={item.id ?? index} style={styles.dataCard}>
          {Object.entries(item)
            .filter(([key, value]) =>
              !["id", "created_at", "updated_at", "is_public"].includes(key) &&
              value !== null && value !== ""
            )
            .map(([key, value]) => (
              <p key={key} style={styles.dataLine}>
                <strong>{key.replaceAll("_", " ")}: </strong>
                {typeof value === "object" ? JSON.stringify(value) : String(value)}
              </p>
            ))}
        </article>
      ))}
    </div>
  );
}

function AdminPanel({ onClose, onRefresh }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  async function verifyAdmin(currentUser) {
    if (!currentUser || !supabase) return false;

    const { data, error } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (error) {
      setMessage("Could not verify administrator access. Check the admin_users table permissions.");
      return false;
    }

    setUser(currentUser);
    setIsAdmin(Boolean(data));
    if (!data) setMessage("This account is not registered as an administrator.");
    return Boolean(data);
  }

  useEffect(() => {
    if (!supabase) {
      setMessage("Supabase is not configured. Check your Vercel environment variables.");
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) verifyAdmin(data.session.user);
    });
  }, []);

  async function signIn(event) {
    event.preventDefault();
    if (!supabase) return;

    setChecking(true);
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setMessage(error.message);
    } else {
      await verifyAdmin(data.user);
    }

    setChecking(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setMessage("You have signed out.");
  }

  async function uploadCertificate(event) {
    event.preventDefault();

    if (!file || !title || !organization) {
      setMessage("Please provide a title, organization, and certificate file.");
      return;
    }

    setUploading(true);
    setMessage("");

    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;

    const { error: uploadError } = await supabase.storage
      .from("certificates")
      .upload(safeName, file);

    if (uploadError) {
      setMessage("File upload failed: " + uploadError.message);
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from("certificates")
      .getPublicUrl(safeName);

    const { error: insertError } = await supabase
      .from("certificates")
      .insert({
        title,
        issuing_organization: organization,
        issue_date: issueDate || null,
        certificate_file: urlData.publicUrl,
        description,
        is_public: true
      });

    if (insertError) {
      setMessage("Certificate record could not be saved: " + insertError.message);
    } else {
      setMessage("Certificate uploaded successfully.");
      setTitle("");
      setOrganization("");
      setIssueDate("");
      setDescription("");
      setFile(null);
      onRefresh();
    }

    setUploading(false);
  }

  async function deleteCertificate(id) {
    if (!window.confirm("Delete this certificate record?")) return;

    const { error } = await supabase
      .from("certificates")
      .delete()
      .eq("id", id);

    setMessage(error ? error.message : "Certificate record deleted.");
    if (!error) onRefresh();
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <button onClick={onClose} style={styles.closeButton} aria-label="Close">
          <X size={22} />
        </button>

        <SectionTitle icon={ShieldCheck}>Administrator Panel</SectionTitle>

        {!user && (
          <form onSubmit={signIn} style={styles.form}>
            <label>Email address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={styles.input} />
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required style={styles.input} />
            <button disabled={checking} style={styles.primaryButton}>
              <LogIn size={17} /> {checking ? "Signing in..." : "Sign in"}
            </button>
          </form>
        )}

        {user && isAdmin && (
          <>
            <p>Signed in as {user.email}</p>
            <form onSubmit={uploadCertificate} style={styles.form}>
              <h3>Upload a certificate</h3>
              <label>Certificate title</label>
              <input value={title} onChange={e => setTitle(e.target.value)} required style={styles.input} />
              <label>Issuing organization</label>
              <input value={organization} onChange={e => setOrganization(e.target.value)} required style={styles.input} />
              <label>Issue date</label>
              <input type="date" value={issueDate} onChange={e => setIssueDate(e.target.value)} style={styles.input} />
              <label>Description</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} style={styles.input} />
              <label>Certificate file (PDF or image)</label>
              <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => setFile(e.target.files?.[0] || null)} required />
              <button disabled={uploading} style={styles.primaryButton}>
                <Upload size={17} /> {uploading ? "Uploading..." : "Upload certificate"}
              </button>
            </form>

            <h3>Manage certificates</h3>
            <AdminCertificateList onDelete={deleteCertificate} />
            <button onClick={signOut} style={styles.secondaryButton}>
              <LogOut size={17} /> Sign out
            </button>
          </>
        )}

        {message && <p style={styles.message}>{message}</p>}
      </div>
    </div>
  );
}

function AdminCertificateList({ onDelete }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    supabase.from("certificates").select("*").then(({ data }) => {
      setItems(data || []);
    });
  }, []);

  return (
    <div>
      {items.map(item => (
        <div key={item.id} style={styles.adminRow}>
          <span>{item.title}</span>
          <button onClick={() => onDelete(item.id)} style={styles.deleteButton}>
            <Trash2 size={16} /> Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [data, setData] = useState({
    education: [],
    experience: [],
    research_projects: [],
    publications: [],
    certificates: []
  });
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [adminOpen, setAdminOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  async function loadData() {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const tables = ["education", "experience", "research_projects", "publications", "certificates"];
    const results = await Promise.all(
      tables.map(table => supabase.from(table).select("*"))
    );

    const nextData = {};
    const nextErrors = [];

    tables.forEach((table, index) => {
      if (results[index].error) {
        nextData[table] = [];
        nextErrors.push(`${table}: ${results[index].error.message}`);
      } else {
        nextData[table] = results[index].data || [];
      }
    });

    nextData.certificates = (nextData.certificates || []).filter(
      item => item.is_public !== false
    );

    setData(nextData);
    setErrors(nextErrors);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <a href="#top" style={styles.brand}>
            {profile.name} <span>{profile.degree}</span>
          </a>
          <button style={styles.menuButton} onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X /> : <Menu />}
          </button>
          <nav style={{ ...styles.nav, ...(mobileMenu ? styles.navOpen : {}) }}>
            {sections.map(section => (
              <a key={section.id} href={`#${section.id}`} onClick={() => setMobileMenu(false)}>
                {section.label}
              </a>
            ))}
            <button style={styles.adminButton} onClick={() => setAdminOpen(true)}>
              <ShieldCheck size={16} /> Admin
            </button>
          </nav>
        </div>
      </header>

      <main id="top">
        <section style={styles.hero}>
          <div style={styles.heroContent}>
           
<img
  src={profile.photo}
  alt="Dr. Megbar Wondie Birhan"
  style={{
    width: "180px",
    height: "180px",
    borderRadius: "50%",
    objectFit: "cover",
    display: "block",
    margin: "0 auto 25px"
  }}
/>

            <p style={styles.eyebrow}>ACADEMIC AND RESEARCH PORTFOLIO</p>
            <h1>{profile.name}, <span>{profile.degree}</span></h1>
            <h2>{profile.title}</h2>
            <p>{profile.institution}</p>
            <a href="#about" style={styles.heroButton}>Explore My Portfolio</a>
          </div>
        </section>

        <section id="about" style={styles.section}>
          <SectionTitle icon={User}>About Me</SectionTitle>
          <p style={styles.intro}>
            I am an Associate Professor of Atmospheric Physics at Debre Markos
            University. My research focuses on atmospheric science, climate
            change, weather radar, drought prediction, remote sensing and
            artificial intelligence. I work to connect scientific research
            with practical solutions for climate resilience and sustainable development.
          </p>
          <h3 style={styles.subheading}>Research interests</h3>
          <div style={styles.tags}>
            {profile.research.map(item => <span key={item} style={styles.tag}>{item}</span>)}
          </div>
          <div style={styles.links}>
            <a href={profile.orcid} target="_blank" rel="noreferrer"><ExternalLink size={16} /> ORCID</a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer"><ExternalLink size={16} /> LinkedIn</a>
            {profile.email && <a href={`mailto:${profile.email}`}><Mail size={16} /> Email</a>}
          </div>
        </section>

        <section id="academic" style={styles.sectionAlt}>
          <div style={styles.section}>
            <SectionTitle icon={GraduationCap}>Academic and Professional Profile</SectionTitle>
            <h3 style={styles.subheading}>Academic Qualifications</h3>
            <DataList rows={data.education} />
            <h3 style={styles.subheading}>Professional Experience</h3>
            <DataList rows={data.experience} />
          </div>
        </section>

        <section id="research" style={styles.section}>
          <SectionTitle icon={FolderOpen}>Research and Achievements</SectionTitle>
          <h3 style={styles.subheading}>Research Projects</h3>
          <DataList rows={data.research_projects} />
          <h3 style={styles.subheading}>Research Grants</h3>
          <p style={styles.muted}>Research grant information will be added here.</p>
          <h3 style={styles.subheading}>Awards and Recognition</h3>
          <p style={styles.muted}>Awards and recognition will be added here.</p>
          <h3 style={styles.subheading}>PhD and MSc Supervision</h3>
          <p style={styles.muted}>Supervision information will be added here.</p>
          <h3 style={styles.subheading}>Conferences and Presentations</h3>
          <p style={styles.muted}>Conference information will be added here.</p>
        </section>

        <section id="publications" style={styles.sectionAlt}>
          <div style={styles.section}>
            <SectionTitle icon={BookOpen}>Publications</SectionTitle>
            <DataList rows={data.publications} />
          </div>
        </section>

        <section id="certificates" style={styles.section}>
          <SectionTitle icon={Award}>Certificates and Training</SectionTitle>
          {loading? (
            <p style={styles.muted}>Loading portfolio information...</p>
          ) : (
            <div style={styles.dataGrid}>
              {data.certificates.map(item => (
                <article key={item.id} style={styles.dataCard}>
                  <h3>{item.title}</h3>
                  <p>{item.issuing_organization}</p>
                  {item.issue_date && <p>{item.issue_date}</p>}
                  {item.description && <p>{item.description}</p>}
                  {item.certificate_file && (
                    <a href={item.certificate_file} target="_blank" rel="noreferrer">
                      View certificate <ExternalLink size={15} />
                    </a>
                  )}
                </article>
              ))}
              {!data. certificates. length && (
                <p style={styles.muted}>Certificates will be displayed here when published.</p>
              )}
            </div>
          )}
        </section>

        {errors.length > 0 && (
          <section style={styles.errorBox}>
            <strong>Some portfolio information could not be loaded.</strong>
            <p>Check the Supabase table permissions and table configuration.</p>
            {errors.map(error => <p key={error}>{error}</p>)}
          </section>
        )}

        {!supabase && (
          <p style={styles.errorBox}>
            Supabase is not configured. Check the Vercel environment variables.
          </p>
        )}
      </main>

      <footer style={styles.footer}>
        <p><strong>{profile.name}, {profile.degree}</strong></p>
        <p>{profile.title} | {profile.institution}</p>
        <p>Academic and Research Portfolio</p>
      </footer>

      {adminOpen && (
        <AdminPanel
          onClose={() => setAdminOpen(false)}
          onRefresh={loadData}
        />
      )}
    </div>
  );
}

const styles = {
  page: { fontFamily: "'DM Sans', Arial, sans-serif", color: "#243449", background: "#fff", minHeight: "100vh" },
  header: { background: "#102b46", color: "#fff", position: "sticky", top: 0, zIndex: 10 },
  headerInner: { maxWidth: 1180, margin: "auto", padding: "15px 22px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 },
  brand: { color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: 16 },
  nav: { display: "flex", alignItems: "center", gap: 20 },
  navOpen: { display: "flex" },
  navLink: { color: "#fff" },
  menuButton: { display: "none", background: "none", color: "white", border: 0 },
  navItem: { color: "white" },
  adminButton: { display: "inline-flex", gap: 7, alignItems: "center", background: "#d5a64a", color: "#102b46", border: 0, borderRadius: 6, padding: "9px 13px", cursor: "pointer", fontWeight: 700 },
  hero: { background: "linear-gradient(120deg,#102b46,#1b4968)", color: "#fff", padding: "90px 22px", textAlign: "center" },
  heroContent: { maxWidth: 850, margin: "auto" },
  eyebrow: { color: "#e4bd70", letterSpacing: 3, fontSize: 13, fontWeight: 700 },
  "hero h1": { fontFamily: "'Playfair Display', Georgia, serif", fontSize: "clamp(34px,5vw,56px)", margin: "20px 0" },
  "hero h2": { fontSize: 21, fontWeight: 500 },
  heroButton: { display: "inline-block", marginTop: 25, padding: "13px 22px", background: "#d5a64a", color: "#102b46", textDecoration: "none", borderRadius: 5, fontWeight: 700 },
  section: { maxWidth: 1050, margin: "auto", padding: "65px 22px" },
  sectionAlt: { background: "#f3f6f9" },
  sectionTitle: { display: "flex", alignItems: "center", gap: 12, color: "#123957", fontSize: 27, margin: "0 0 28px", fontFamily: "'Playfair Display', Georgia, serif" },
  intro: { fontSize: 18, lineHeight: 1.9, maxWidth: 900 },
  subheading: { color: "#173e5d", marginTop: 32 },
  tags: { display: "flex", flexWrap: "wrap", gap: 10 },
  tag: { background: "#e8eff5", color: "#173e5d", padding: "9px 13px", borderRadius: 20, fontSize: 14 },
  links: { display: "flex", flexWrap: "wrap", gap: 20, marginTop: 25 },
  dataGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 16 },
  dataCard: { background: "#fff", border: "1px solid #e1e7ed", borderRadius: 8, padding: 18, boxShadow: "0 3px 12px #102b4610" },
  dataLine: { lineHeight: 1.6, textTransform: "none" },
  muted: { color: "#718096", lineHeight: 1.7 },
  footer: { background: "#102b46", color: "#fff", textAlign: "center", padding: 30, lineHeight: 1.7 },
  overlay: { position: "fixed", inset: 0, zIndex: 30, background: "#071827bb", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 },
  modal: { position: "relative", background: "#fff", borderRadius: 12, padding: 28, width: "min(600px,100%)", maxHeight: "90vh", overflowY: "auto" },
  closeButton: { position: "absolute", right: 15, top: 15, border: 0, background: "transparent", cursor: "pointer" },
  form: { display: "flex", flexDirection: "column", gap: 12, marginTop: 20 },
  input: { border: "1px solid #cbd5e0", borderRadius: 6, padding: 11, font: "inherit", width: "100%", boxSizing: "border-box" },
  primaryButton: { display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 8, background: "#123957", color: "#fff", border: 0, borderRadius: 6, padding: 12, cursor: "pointer", fontWeight: 700 },
  secondaryButton: { display: "inline-flex", alignItems: "center", gap: 8, background: "#e8eff5", color: "#123957", border: 0, borderRadius: 6, padding: 11, cursor: "pointer", marginTop: 20 },
  deleteButton: { display: "inline-flex", gap: 5, alignItems: "center", background: "#fff0f0", color: "#a12626", border: 0, padding: 8, borderRadius: 5, cursor: "pointer" },
  adminRow: { display: "flex", justifyContent: "space-between", gap: 12, padding: 10, borderBottom: "1px solid #eee" },
  message: { background: "#f0f4f8", padding: 12, borderRadius: 6, marginTop: 15 },
  errorBox: { maxWidth: 1050, margin: "20px auto", padding: 20, background: "#fff1f0", color: "#8b2727", borderRadius: 8 }
};
