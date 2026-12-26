
import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  User,
  Menu,
  X,
  ShieldCheck,
  ExternalLink,
  GraduationCap,
  FolderOpen,
  BookOpen,
  Award,
  LogOut,
  Plus,
  Trash2,
  Lock,
  Mail
} from "lucide-react";

// --------------------------------------------------
// SUPABASE CONNECTION
// --------------------------------------------------

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

// --------------------------------------------------
// ACADEMIC PROFILE
// --------------------------------------------------

const profile = {
  name: "Dr. Megbar Wondie Birhan",
  degree: "PhD",
  title: "Associate Professor of Atmospheric Physics",
  institution: "Debre Markos University, Ethiopia",
  photo: "/profile.jpg",
  orcid: "https://orcid.org/0000-0002-7061-6738",
  linkedin: "https://www.linkedin.com/in/megbar-wondie-phd-029925329",
  research: [
    "Atmospheric Physics",
    "Climate Change and Variability",
    "Weather Radar",
    "Drought Prediction and Early Warning",
    "Remote Sensing",
    "Artificial Intelligence and Machine Learning",
    "Hydrometeorology",
    "Watershed Science"
  ]
};

const sections = [
  { id: "about", label: "About" },
  { id: "academic", label: "Academic Profile" },
  { id: "research", label: "Research" },
  { id: "publications", label: "Publications" },
  { id: "certificates", label: "Certificates" }
];

// --------------------------------------------------
// DISPLAY COMPONENTS
// --------------------------------------------------

function SectionTitle({ icon: Icon, children }) {
  return (
    <h2 style={styles.sectionTitle}>
      {Icon && <Icon size={25} />}
      <span>{children}</span>
    </h2>
  );
}

function DataList({ rows = [] }) {
  if (!rows.length) {
    return (
      <p style={styles.muted}>
        Information will be displayed here when available.
      </p>
    );
  }

  const fields = [
    ["qualification", "Qualification"],
    ["field", "Field"],
    ["institution", "Institution"],
    ["year_completed", "Year"],
    ["position", "Position"],
    ["start_date", "Start date"],
    ["end_date", "End date"],
    ["project_title", "Project"],
    ["title", "Title"],
    ["funding_organization", "Funding organization"],
    ["awarding_organization", "Awarding organization"],
    ["role", "Role"],
    ["amount", "Amount"],
    ["currence", "Currency"],
    ["student_name", "Student"],
    ["degree", "Degree"],
    ["thesis_title", "Thesis title"],
    ["complation_year", "Completion year"],
    ["publication_statuse", "Publication status"],
    ["conference_name", "Conference"],
    ["presentation_title", "Presentation"],
    ["presentation_type", "Presentation type"],
    ["location", "Location"],
    ["conference_date", "Date"],
    ["issuing_organization", "Issuing organization"],
    ["issue_date", "Issue date"],
    ["description", "Description"],
    ["descrption", "Description"]
  ];

  return (
    <div style={styles.dataGrid}>
      {rows.map((item, index) => (
        <article
          key={item.id ?? index}
          style={styles.dataCard}
        >
          <h3 style={styles.cardTitle}>
            {item.project_title ||
              item.title ||
              item.qualification ||
              item.position ||
              item.student_name ||
              item.conference_name ||
              item.presentation_title ||
              "Academic Record"}
          </h3>

          {fields.map(([key, label]) => {
            const value = item[key];

            if (
              value === null ||
              value === undefined ||
              value === "" ||
              key === "title" ||
              key === "project_title" ||
              key === "qualification" ||
              key === "position" ||
              key === "student_name" ||
              key === "conference_name" ||
              key === "presentation_title"
            ) {
              return null;
            }

            return (
              <p key={key} style={styles.cardText}>
                <strong>{label}:</strong> {String(value)}
              </p>
            );
          })}

          {item.certificate_file && (
            <a
              href={item.certificate_file}
              target="_blank"
              rel="noreferrer"
              style={styles.link}
            >
              View certificate <ExternalLink size={15} />
            </a>
          )}

          {item.description && (
            <p style={styles.cardText}>{item.description}</p>
          )}
        </article>
      ))}
    </div>
  );
}

// --------------------------------------------------
// ADMINISTRATOR PANEL
// --------------------------------------------------

function AdminPanel({
  onClose,
  onRefresh,
  initialRecoveryMode,
  onRecoveryComplete
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [session, setSession] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(
    Boolean(initialRecoveryMode)
  );

  const [certificate, setCertificate] = useState({
    title: "",
    issuing_organization: "",
    issue_date: "",
    certificate_file: "",
    description: "",
    is_public: true
  });

  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        verifyAdmin(data.session);
      }
    });
  }, []);

  async function verifyAdmin(currentSession) {
    const userId = currentSession?.user?.id;

    if (!userId) return;

    const { data, error } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) {
      await supabase.auth.signOut();
      setSession(null);
      setMessage(
        "This account is not registered as an administrator."
      );
      return;
    }

    setSession(currentSession);
    setMessage("");
    loadCertificates();
  }

  async function login(event) {
    event.preventDefault();

    if (!supabase) {
      setMessage("Supabase is not configured.");
      return;
    }

    setBusy(true);
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setMessage(error.message);
    } else {
      await verifyAdmin(data.session);
    }

    setBusy(false);
  }

  async function requestPasswordRecovery(event) {
    event.preventDefault();

    if (!supabase) return;

    setBusy(true);
    setMessage("");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin
    });

    setMessage(
      error
        ? error.message
        : "Password recovery instructions have been sent to your email."
    );

    setBusy(false);
  }

  async function updatePassword(event) {
    event.preventDefault();

    if (!supabase) return;

    if (newPassword.length < 6) {
      setMessage("Please use a password with at least 6 characters.");
      return;
    }

    setBusy(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    setMessage(
      error
        ? error.message
        : "Your password has been updated successfully."
    );

    if (!error) {
      setRecoveryMode(false);
      onRecoveryComplete?.();
    }

    setBusy(false);
  }

  async function loadCertificates() {
    if (!supabase) return;

    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .order("issue_date", { ascending: false });

    if (error) {
      setMessage("Could not load certificates: " + error.message);
      return;
    }

    setCertificates(data || []);
  }

  async function addCertificate(event) {
    event.preventDefault();

    if (!supabase) return;

    setBusy(true);
    setMessage("");

    const { error } = await supabase
      .from("certificates")
      .insert([certificate]);

    if (error) {
      setMessage("Could not save certificate: " + error.message);
    } else {
      setMessage("Certificate record added successfully.");
      setCertificate({
        title: "",
        issuing_organization: "",
        issue_date: "",
        certificate_file: "",
        description: "",
        is_public: true
      });
      await loadCertificates();
      await onRefresh();
    }

    setBusy(false);
  }

  async function deleteCertificate(id) {
    if (!window.confirm("Are you sure you want to delete this certificate record?")) {
      return;
    }

    const { error } = await supabase
      .from("certificates")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage("Could not delete certificate: " + error.message);
    } else {
      setMessage("Certificate record deleted.");
      await loadCertificates();
      await onRefresh();
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setCertificates([]);
    setMessage("You have signed out.");
  }

  const fieldStyle = {
    ...styles.input,
    width: "100%",
    boxSizing: "border-box"
  };

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.adminModal}>
        <div style={styles.adminHeader}>
          <h2 style={{ margin: 0 }}>Administrator Panel</h2>
          <button onClick={onClose} style={styles.closeButton}>
            <X />
          </button>
        </div>

        {!supabase ? (
          <p style={styles.errorText}>
            Supabase is not configured. Check your environment variables.
          </p>
        ) : recoveryMode && !session ? (
          <form onSubmit={updatePassword}>
            <h3>Set a new password</h3>
            <label>New password</label>
            <input
              style={fieldStyle}
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              required
              minLength={6}
            />
            <button style={styles.primaryButton} disabled={busy}>
              {busy ? "Updating..." : "Update password"}
            </button>
          </form>
        ) : !session ? (
          <>
            <h3>
              <Lock size={18} /> Administrator Login
            </h3>

            <form onSubmit={login}>
              <label>Email address</label>
              <input
                style={fieldStyle}
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                style={fieldStyle}
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />

              <button style={styles.primaryButton} disabled={busy}>
                {busy ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <button
              style={styles.textButton}
              onClick={() => setRecoveryMode(true)}
            >
              Forgot password? Set a new password
            </button>

            {recoveryMode && (
              <form onSubmit={requestPasswordRecovery}>
                <label>Email address for recovery</label>
                <input
                  style={fieldStyle}
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
                <button style={styles.primaryButton} disabled={busy}>
                  <Mail size={16} /> Send recovery email
                </button>
              </form>
            )}
          </>
        ) : (
          <>
            <div style={styles.adminToolbar}>
              <p>Signed in as {session.user.email}</p>
              <button onClick={logout} style={styles.secondaryButton}>
                <LogOut size={16} /> Sign out
              </button>
            </div>

            <h3>Add a certificate record</h3>
            <form onSubmit={addCertificate}>
              <label>Certificate title</label>
              <input
                style={fieldStyle}
                value={certificate.title}
                onChange={e =>
                  setCertificate({ ...certificate, title: e.target.value })
                }
                required
              />

              <label>Issuing organization</label>
              <input
                style={fieldStyle}
                value={certificate.issuing_organization}
                onChange={e =>
                  setCertificate({
                    ...certificate,
                    issuing_organization: e.target.value
                  })
                }
              />

              <label>Issue date</label>
              <input
                style={fieldStyle}
                type="date"
                value={certificate.issue_date}
                onChange={e =>
                  setCertificate({
                    ...certificate,
                    issue_date: e.target.value
                  })
                }
              />

              <label>Certificate file URL</label>
              <input
                style={fieldStyle}
                type="url"
                placeholder="Paste the public certificate file URL"
                value={certificate.certificate_file}
                onChange={e =>
                  setCertificate({
                    ...certificate,
                    certificate_file: e.target.value
                  })
                }
              />

              <label>Description</label>
              <textarea
                style={fieldStyle}
                rows={3}
                value={certificate.description}
                onChange={e =>
                  setCertificate({
                    ...certificate,
                    description: e.target.value
                  })
                }
              />

              <label style={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={certificate.is_public}
                  onChange={e =>
                    setCertificate({
                      ...certificate,
                      is_public: e.target.checked
                    })
                  }
                />
                Show this certificate publicly
              </label>

              <button style={styles.primaryButton} disabled={busy}>
                <Plus size={17} /> Save certificate record
              </button>
            </form>

            <h3>Existing certificate records</h3>
            {certificates.map(item => (
              <div key={item.id} style={styles.adminRecord}>
                <span>{item.title}</span>
                <button
                  onClick={() => deleteCertificate(item.id)}
                  style={styles.deleteButton}
                  title="Delete certificate record"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </>
        )}

        {message && <p style={styles.message}>{message}</p>}
      </div>
    </div>
  );
}

// --------------------------------------------------
// MAIN PORTFOLIO APPLICATION
// --------------------------------------------------

export default function App() {
  const [data, setData] = useState({
    education: [],
    experience: [],
    research_projects: [],
    research_grants: [],
    awards: [],
    supervision: [],
    publications: [],
    certificates: [],
    conferences: []
  });

  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [adminOpen, setAdminOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [recoveryRequested, setRecoveryRequested] = useState(false);

  useEffect(() => {
    if (!supabase) return;

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(event => {
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryRequested(true);
        setAdminOpen(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadData() {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const tables = [
      "education",
      "experience",
      "research_projects",
      "research_grants",
      "awards",
      "supervision",
      "publications",
      "certificates",
      "conferences"
    ];

    const results = await Promise.all(
      tables.map(table => supabase.from(table).select("*"))
    );

    const nextData = {};
    const nextErrors = [];

    tables.forEach((table, index) => {
      if (results[index].error) {
        nextData[table] = [];
        nextErrors.push(
          `${table}: ${results[index].error.message}`
        );
      } else {
        nextData[table] = results[index].data || [];
      }
    });

    tables.forEach(table => {
      nextData[table] = (nextData[table] || []).filter(
        item => item.is_public !== false
      );
    });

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

          <button
            style={styles.menuButton}
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle navigation"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>

          <nav
            style={{
              ...styles.nav,
              ...(mobileMenu ? styles.navOpen : {})
            }}
          >
            {sections.map(section => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={() => setMobileMenu(false)}
              >
                {section.label}
              </a>
            ))}

            <button
              style={styles.adminButton}
              onClick={() => setAdminOpen(true)}
            >
              <ShieldCheck size={16} /> Admin
            </button>
          </nav>
        </div>
      </header>

      <main id="top">
        <section style={styles.hero}>
          <div style={styles.heroContent}>
           <img
  src="https://raw.githubusercontent.com/birhan12-cloud/megbar-academic-portfolio/portfolio-expansion/megbar-profile.jpg"
  alt="Dr. Megbar Wondie Birhan"
  style={styles.profileCircle}
/>

            <p style={styles.eyebrow}>
              ACADEMIC AND RESEARCH PORTFOLIO
            </p>

            <h1>
              {profile.name}, <span>{profile.degree}</span>
            </h1>

            <h2>{profile.title}</h2>
            <p>{profile.institution}</p>

            <a href="#about" style={styles.heroButton}>
              Explore My Portfolio
            </a>
          </div>
        </section>

        <section id="about" style={styles.section}>
          <SectionTitle icon={User}>About Me</SectionTitle>

          <p style={styles.intro}>
            I am an Associate Professor of Atmospheric Physics at
            Debre Markos University. My research focuses on atmospheric
            science, climate change, weather radar, drought prediction,
            remote sensing and artificial intelligence. I work to connect
            scientific research with practical solutions for climate
            resilience and sustainable development.
          </p>

          <h3 style={styles.subheading}>Research interests</h3>

          <div style={styles.tags}>
            {profile.research.map(item => (
              <span key={item} style={styles.tag}>{item}</span>
            ))}
          </div>

          <div style={styles.links}>
            <a href={profile.orcid} target="_blank" rel="noreferrer">
              <ExternalLink size={16} /> ORCID
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              <ExternalLink size={16} /> LinkedIn
            </a>
          </div>
        </section>

        <section id="academic" style={styles.sectionAlt}>
          <div style={styles.section}>
            <SectionTitle icon={GraduationCap}>
              Academic and Professional Profile
            </SectionTitle>

            <h3 style={styles.subheading}>Academic Qualifications</h3>
            {loading ? (
              <p style={styles.muted}>Loading education...</p>
            ) : (
              <DataList rows={data.education} />
            )}

            <h3 style={styles.subheading}>Professional Experience</h3>
            {loading ? (
              <p style={styles.muted}>Loading experience...</p>
            ) : (
              <DataList rows={data.experience} />
            )}
          </div>
        </section>

        <section id="research" style={styles.section}>
          <SectionTitle icon={FolderOpen}>
            Research and Achievements
          </SectionTitle>

          <h3 style={styles.subheading}>Research Projects</h3>
          {loading ? (
            <p style={styles.muted}>Loading research projects...</p>
          ) : (
            <DataList rows={data.research_projects} />
          )}

          <h3 style={styles.subheading}>Research Grants</h3>
          {loading ? (
            <p style={styles.muted}>Loading research grants...</p>
          ) : (
            <DataList rows={data.research_grants} />
          )}

          <h3 style={styles.subheading}>Awards and Recognition</h3>
          {loading ? (
            <p style={styles.muted}>Loading awards and recognition...</p>
          ) : (
            <DataList rows={data.awards} />
          )}

          <h3 style={styles.subheading}>PhD and MSc Supervision</h3>
          {loading ? (
            <p style={styles.muted}>Loading supervision information...</p>
          ) : (
            <div style={styles.dataGrid}>
              {data.supervision.map((item, index) => (
                <article
                  key={item.id ?? index}
                  style={styles.dataCard}
                >
                  <h3 style={styles.cardTitle}>
                    {item.student_name || "Student"}
                  </h3>
                  {item.degree && <p><strong>Degree:</strong> {item.degree}</p>}
                  {item.thesis_title && <p><strong>Thesis Title:</strong> {item.thesis_title}</p>}
                  {item.institution && <p><strong>Institution:</strong> {item.institution}</p>}
                  {item.role && <p><strong>Role:</strong> {item.role}</p>}
                  {item.complation_year && <p><strong>Year:</strong> {item.complation_year}</p>}
                  {item.publication_statuse && <p><strong>Publication Status:</strong> {item.publication_statuse}</p>}
                </article>
              ))}
              {!data.supervision.length && (
                <p style={styles.muted}>
                  Supervision information will be displayed here when published.
                </p>
              )}
            </div>
          )}

          <h3 style={styles.subheading}>Conferences and Presentations</h3>
          {loading ? (
            <p style={styles.muted}>Loading conference information...</p>
          ) : (
            <div style={styles.dataGrid}>
              {data.conferences.map((item, index) => (
                <article
                  key={item.id ?? index}
                  style={styles.dataCard}
                >
                  <h3 style={styles.cardTitle}>
                    {item.presentation_title ||
                      item.conference_name ||
                      "Conference Presentation"}
                  </h3>

                  {item.conference_name && (
                    <p><strong>Conference:</strong> {item.conference_name}</p>
                  )}
                  {item.presentation_type && (
                    <p><strong>Presentation type:</strong> {item.presentation_type}</p>
                  )}
                  {item.location && (
                    <p><strong>Location:</strong> {item.location}</p>
                  )}
                  {item.conference_date && (
                    <p><strong>Date:</strong> {item.conference_date}</p>
                  )}
                  {item.descrption && (
                    <p>{item.descrption}</p>
                  )}
                  {item.certificate_zip_ulr && (
                    <a
                      href={item.certificate_zip_ulr}
                      target="_blank"
                      rel="noreferrer"
                      style={styles.link}
                    >
                      <Award size={16} /> Download conference certificates
                    </a>
                  )}
                </article>
              ))}

              {!data.conferences.length && (
                <p style={styles.muted}>
                  Conference information will be displayed here when published.
                </p>
              )}
            </div>
          )}
        </section>

        <section id="publications" style={styles.sectionAlt}>
          <div style={styles.section}>
            <SectionTitle icon={BookOpen}>Publications</SectionTitle>
            {loading ? (
              <p style={styles.muted}>Loading publications...</p>
            ) : (
              <DataList rows={data.publications} />
            )}
          </div>
        </section>

        <section id="certificates" style={styles.section}>
          <SectionTitle icon={Award}>Certificates and Training</SectionTitle>

          {loading ? (
            <p style={styles.muted}>Loading certificates...</p>
          ) : (
            <div style={styles.dataGrid}>
              {data.certificates.map(item => (
                <article key={item.id} style={styles.dataCard}>
                  <h3 style={styles.cardTitle}>{item.title}</h3>
                  {item.issuing_organization && (
                    <p>{item.issuing_organization}</p>
                  )}
                  {item.issue_date && <p>{item.issue_date}</p>}
                  {item.description && <p>{item.description}</p>}

                  {item.certificate_file && (
                    <a
                      href={item.certificate_file}
                      target="_blank"
                      rel="noreferrer"
                      style={styles.link}
                    >
                      View certificate <ExternalLink size={15} />
                    </a>
                  )}
                </article>
              ))}

              {!data.certificates.length && (
                <p style={styles.muted}>
                  Certificates will be displayed here when published.
                </p>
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
          onClose={() => {
            setAdminOpen(false);
            setRecoveryRequested(false);
          }}
          onRefresh={loadData}
          initialRecoveryMode={recoveryRequested}
          onRecoveryComplete={() => setRecoveryRequested(false)}
        />
      )}
    </div>
  );
}

// --------------------------------------------------
// WEBSITE STYLES
// --------------------------------------------------

const styles = {
  page: {
    fontFamily: "Arial, sans-serif",
    color: "#243548",
    background: "#ffffff",
    minHeight: "100vh",
    lineHeight: 1.6
  },
  header: {
    background: "#102b46",
    color: "#ffffff",
    position: "sticky",
    top: 0,
    zIndex: 20
  },
  headerInner: {
    maxWidth: 1180,
    margin: "auto",
    padding: "14px 22px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12
  },
  brand: {
    color: "#ffffff",
    fontWeight: 700,
    textDecoration: "none",
    fontSize: 17
  },
  nav: {
    display: "flex",
    alignItems: "center",
    gap: 20
  },
  navOpen: {
    display: "flex"
  },
  menuButton: {
    display: "none",
    background: "transparent",
    border: 0,
    color: "#ffffff",
    cursor: "pointer"
  },
  adminButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    background: "#c9a66b",
    color: "#102b46",
    border: 0,
    borderRadius: 5,
    padding: "9px 13px",
    cursor: "pointer",
    fontWeight: 700
  },
  hero: {
    background: "linear-gradient(135deg,#102b46,#1c5275)",
    color: "#ffffff",
    padding: "85px 20px",
    textAlign: "center"
  },
  heroContent: {
    maxWidth: 850,
    margin: "auto"
  },
 profileCircle: {
  width: 145,
  height: 145,
  borderRadius: "50%",
  objectFit: "cover",
  objectPosition: "center",
  display: "block",
  margin: "0 auto 24px",
  border: "5px solid rgba(255,255,255,.7)"
},
  eyebrow: {
    color: "#e5c995",
    letterSpacing: 2,
    fontSize: 13,
    fontWeight: 700
  },
  heroButton: {
    display: "inline-block",
    marginTop: 22,
    background: "#c9a66b",
    color: "#102b46",
    padding: "12px 22px",
    borderRadius: 5,
    textDecoration: "none",
    fontWeight: 700
  },
  section: {
    maxWidth: 1120,
    margin: "auto",
    padding: "65px 24px"
  },
  sectionAlt: {
    background: "#f4f6f7"
  },
  sectionTitle: {
    color: "#123957",
    display: "flex",
    alignItems: "center",
    gap: 12,
    fontSize: 27,
    borderBottom: "2px solid #c9a66b",
    paddingBottom: 13,
    marginTop: 0,
    marginBottom: 28
  },
  intro: {
    fontSize: 17,
    lineHeight: 1.9,
    maxWidth: 950
  },
  subheading: {
    color: "#173c5d",
    marginTop: 35,
    marginBottom: 16,
    fontSize: 21
  },
  tags: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10
  },
  tag: {
    background: "#edf2f5",
    color: "#173c5d",
    borderRadius: 20,
    padding: "8px 13px",
    fontSize: 14
  },
  links: {
    display: "flex",
    gap: 22,
    marginTop: 25,
    flexWrap: "wrap"
  },
  link: {
    color: "#17628c",
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    fontWeight: 700,
    textDecoration: "none",
    marginTop: 10
  },
  dataGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
    gap: 18
  },
  dataCard: {
    background: "#ffffff",
    border: "1px solid #e4e9ed",
    borderRadius: 8,
    padding: 20,
    boxShadow: "0 3px 12px rgba(16,43,70,.05)"
  },
  cardTitle: {
    color: "#123957",
    marginTop: 0,
    fontSize: 18
  },
  cardText: {
    lineHeight: 1.65,
    overflowWrap: "anywhere"
  },
  muted: {
    color: "#68798a",
    fontStyle: "italic"
  },
  errorBox: {
    maxWidth: 1120,
    margin: "20px auto",
    padding: 20,
    background: "#fff0f0",
    color: "#8c2525",
    border: "1px solid #e8baba",
    borderRadius: 6
  },
  footer: {
    background: "#102b46",
    color: "#ffffff",
    textAlign: "center",
    padding: "35px 20px"
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,.65)",
    zIndex: 100,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
    overflowY: "auto"
  },
  adminModal: {
    background: "#ffffff",
    borderRadius: 9,
    padding: 25,
    width: "100%",
    maxWidth: 600,
    maxHeight: "90vh",
    overflowY: "auto",
    boxSizing: "border-box"
  },
  adminHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #e4e9ed",
    paddingBottom: 15,
    marginBottom: 20,
    color: "#123957"
  },
  closeButton: {
    border: 0,
    background: "transparent",
    cursor: "pointer"
  },
  input: {
    display: "block",
    border: "1px solid #cbd5dc",
    borderRadius: 5,
    padding: 11,
    marginTop: 6,
    marginBottom: 15,
    fontSize: 15
  },
  primaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    background: "#123957",
    color: "#ffffff",
    border: 0,
    borderRadius: 5,
    padding: "12px 18px",
    marginTop: 10,
    cursor: "pointer",
    fontWeight: 700
  },
  secondaryButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    background: "#edf2f5",
    color: "#123957",
    border: 0,
    borderRadius: 5,
    padding: "9px 12px",
    cursor: "pointer"
  },
  textButton: {
    display: "block",
    border: 0,
    background: "transparent",
    color: "#17628c",
    cursor: "pointer",
    marginTop: 15,
    padding: 0
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    marginTop: 10
  },
  adminToolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10
  },
  adminRecord: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    borderBottom: "1px solid #e4e9ed",
    padding: "12px 0"
  },
  deleteButton: {
    background: "#fff0f0",
    color: "#a32222",
    border: 0,
    borderRadius: 5,
    padding: 8,
    cursor: "pointer"
  },
  message: {
    background: "#f1f5f8",
    padding: 12,
    borderRadius: 5,
    marginTop: 18,
    overflowWrap: "anywhere"
  },
  errorText: {
    color: "#a32222"
  }
};
