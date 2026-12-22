
import React, { useEffect, useState } from "react";
import profilePhoto from "../megbar-profile.jpg";
import { createClient } from "@supabase/supabase-js";
import {
  User, BookOpen, FolderOpen, Award, FileText, GraduationCap,
  LogIn, LogOut, Upload, Trash2, ExternalLink, Menu, X,
  ShieldCheck, Pencil, Save, Lock
} from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

const supabase = SUPABASE_URL && SUPABASE_KEY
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

function AdminCertificateList({ onDelete, onEdit }) {
  const [items, setItems] = useState([]);

  async function loadCertificates() {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .order("issue_date", { ascending: false });

    if (!error) setItems(data || []);
  }

  useEffect(() => {
    loadCertificates();
  }, []);

  return (
    <div>
      {items.map(item => (
        <div key={item.id} style={styles.adminRow}>
          <span>{item.title}</span>
          <div style={styles.actionGroup}>
            <button type="button" onClick={() => onEdit(item)} style={styles.editButton}>
              <Pencil size={15} /> Edit
            </button>
            <button type="button" onClick={() => onDelete(item.id)} style={styles.deleteButton}>
              <Trash2 size={15} /> Delete
            </button>
          </div>
        </div>
      ))}
      {!items.length && <p style={styles.muted}>No certificates found.</p>}
    </div>
  );
}

function AdminPanel({
  onClose,
  onRefresh,
  initialRecoveryMode = false,
  onRecoveryComplete
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("");

  const [recoveryMode, setRecoveryMode] = useState(initialRecoveryMode);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [certificateId, setCertificateId] = useState(null);
  const [certificateTitle, setCertificateTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [educationItems, setEducationItems] = useState([]);
  const [educationId, setEducationId] = useState(null);
  const [qualification, setQualification] = useState("");
  const [field, setField] = useState("");
  const [institution, setInstitution] = useState("");
  const [yearCompleted, setYearCompleted] = useState("");
  const [educationDescription, setEducationDescription] = useState("");
  const [educationSaving, setEducationSaving] = useState(false);

  useEffect(() => {
    if (!supabase || recoveryMode) return;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!error && data.session?.user) {
        verifyAdmin(data.session.user);
      }
    });
  }, []);

  async function verifyAdmin(currentUser) {
    if (!currentUser || !supabase) return false;

    const { data, error } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (error) {
      setMessage("Could not verify administrator access. Check admin_users permissions.");
      return false;
    }

    setUser(currentUser);
    setIsAdmin(Boolean(data));

    if (!data) setMessage("This account is not registered as an administrator.");
    return Boolean(data);
  }

  async function updatePassword(event) {
    event.preventDefault();

    if (!supabase) return;

    if (newPassword.length < 8) {
      setMessage("Please use a password with at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("The two passwords do not match.");
      return;
    }

    setChecking(true);
    setMessage("");

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      setMessage("Password update failed: " + error.message);
    } else {
      setMessage("Your password has been changed successfully. Please sign in with your new password.");

      setNewPassword("");
      setConfirmPassword("");
      setPassword("");
      setUser(null);
      setIsAdmin(false);

      await supabase.auth.signOut();

      setRecoveryMode(false);
      onRecoveryComplete?.();
    }

    setChecking(false);
  }

  async function requestPasswordReset() {
    if (!supabase) return;

    if (!email.trim()) {
      setMessage("Enter your administrator email address first.");
      return;
    }

    setChecking(true);
    setMessage("");

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin
    });

    setMessage(
      error
        ? "Could not send reset email: " + error.message
        : "Password-reset email sent. Open the newest email and click Reset password."
    );

    setChecking(false);
  }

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
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setMessage("You have signed out.");
  }

  function clearCertificateForm() {
    setCertificateId(null);
    setCertificateTitle("");
    setOrganization("");
    setIssueDate("");
    setDescription("");
    setFile(null);
  }

  async function uploadCertificate(event) {
    event.preventDefault();

    if (!certificateTitle.trim() || !organization.trim()) {
      setMessage("Please provide a certificate title and issuing organization.");
      return;
    }

    if (!certificateId && !file) {
      setMessage("Please choose a certificate file.");
      return;
    }

    setUploading(true);
    setMessage("");

    let certificateUrl = null;

    if (file) {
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

      certificateUrl = urlData.publicUrl;
    }

    const record = {
      title: certificateTitle.trim(),
      issuing_organization: organization.trim(),
      issue_date: issueDate || null,
      description,
      is_public: true
    };

    if (certificateUrl) record.certificate_file = certificateUrl;

    const result = certificateId
      ? await supabase.from("certificates").update(record).eq("id", certificateId)
      : await supabase.from("certificates").insert({
          ...record,
          certificate_file: certificateUrl
        });

    if (result.error) {
      setMessage("Certificate could not be saved: " + result.error.message);
    } else {
      setMessage(certificateId ? "Certificate updated successfully." : "Certificate uploaded successfully.");
      clearCertificateForm();
      onRefresh();
    }

    setUploading(false);
  }

  function editCertificate(item) {
    setCertificateId(item.id);
    setCertificateTitle(item.title || "");
    setOrganization(item.issuing_organization || "");
    setIssueDate(item.issue_date || "");
    setDescription(item.description || "");
    setFile(null);

    setMessage("Editing certificate. Choose a new file only if you want to replace the existing file.");

    document.getElementById("admin-certificate-form")?.scrollIntoView({
      behavior: "smooth"
    });
  }

  async function deleteCertificate(id) {
    if (!window.confirm("Delete this certificate record?")) return;

    const { error } = await supabase.from("certificates").delete().eq("id", id);

    setMessage(error ? error.message : "Certificate record deleted.");

    if (!error) onRefresh();
  }

  async function loadEducation() {
    const { data, error } = await supabase
      .from("education")
      .select("*")
      .order("year_completed", { ascending: false });

    if (error) {
      setMessage("Could not load education records: " + error.message);
    } else {
      setEducationItems(data || []);
    }
  }

  function clearEducationForm() {
    setEducationId(null);
    setQualification("");
    setField("");
    setInstitution("");
    setYearCompleted("");
    setEducationDescription("");
  }

  function editEducation(item) {
    setEducationId(item.id);
    setQualification(item.qualification || "");
    setField(item.field || "");
    setInstitution(item.institution || "");
    setYearCompleted(item.year_completed ? String(item.year_completed) : "");
    setEducationDescription(item.description || "");
  }

  async function saveEducation(event) {
    event.preventDefault();
    setEducationSaving(true);
    setMessage("");

    const record = {
      qualification: qualification.trim(),
      field: field.trim(),
      institution: institution.trim(),
      year_completed: yearCompleted ? Number(yearCompleted) : null,
      description: educationDescription,
      is_public: true
    };

    const result = educationId
      ? await supabase.from("education").update(record).eq("id", educationId)
      : await supabase.from("education").insert(record);

    if (result.error) {
      setMessage("Education record could not be saved: " + result.error.message);
    } else {
      setMessage(educationId ? "Education record updated." : "Education record added.");
      clearEducationForm();
      await loadEducation();
      onRefresh();
    }

    setEducationSaving(false);
  }

  async function deleteEducation(id) {
    if (!window.confirm("Delete this education record?")) return;

    const { error } = await supabase.from("education").delete().eq("id", id);

    setMessage(error ? error.message : "Education record deleted.");

    if (!error) {
      await loadEducation();
      onRefresh();
    }
  }

  useEffect(() => {
    if (user && isAdmin) loadEducation();
  }, [user, isAdmin]);

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <button onClick={onClose} style={styles.closeButton} aria-label="Close">
          <X size={22} />
        </button>

        <SectionTitle icon={ShieldCheck}>Administrator Panel</SectionTitle>

        {recoveryMode && (
          <form onSubmit={updatePassword} style={styles.form}>
            <h3>Reset Your Password</h3>

            <p style={styles.muted}>
              Enter and confirm your new administrator password.
              Use at least 8 characters.
            </p>

            <label>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              minLength={8}
              autoComplete="new-password"
              required
              style={styles.input}
            />

            <label>Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              minLength={8}
              autoComplete="new-password"
              required
              style={styles.input}
            />

            <button disabled={checking} style={styles.primaryButton}>
              <Lock size={17} />
              {checking ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}

        {!user && !recoveryMode && (
          <>
            <form onSubmit={signIn} style={styles.form}>
              <label>Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                style={styles.input}
                autoComplete="username"
              />

              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                style={styles.input}
                autoComplete="current-password"
              />

              <button disabled={checking} style={styles.primaryButton}>
                <LogIn size={17} />
                {checking ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <button
              type="button"
              onClick={requestPasswordReset}
              disabled={checking}
              style={styles.textButton}
            >
              {checking ? "Please wait..." : "Forgot your password? Send reset email"}
            </button>
          </>
        )}

        {user && isAdmin && !recoveryMode && (
          <>
            <p>Signed in as <strong>{user.email}</strong></p>

            <div style={styles.adminSection}>
              <h3>Manage Education</h3>

              <form onSubmit={saveEducation} style={styles.form}>
                <label>Qualification (e.g. PhD, MSc, BSc)</label>
                <input value={qualification} onChange={e => setQualification(e.target.value)} required style={styles.input} />

                <label>Field of study</label>
                <input value={field} onChange={e => setField(e.target.value)} required style={styles.input} />

                <label>Institution</label>
                <input value={institution} onChange={e => setInstitution(e.target.value)} required style={styles.input} />

                <label>Year completed</label>
                <input type="number" value={yearCompleted} onChange={e => setYearCompleted(e.target.value)} style={styles.input} />

                <label>Description</label>
                <textarea value={educationDescription} onChange={e => setEducationDescription(e.target.value)} style={styles.input} />

                <button disabled={educationSaving} style={styles.primaryButton}>
                  <Save size={17} />
                  {educationSaving ? "Saving..." : educationId ? "Update Education" : "Add Education"}
                </button>

                {educationId && (
                  <button type="button" onClick={clearEducationForm} style={styles.secondaryButton}>
                    Cancel editing
                  </button>
                )}
              </form>

              <h4>Existing education records</h4>

              {educationItems.map(item => (
                <div key={item.id} style={styles.adminRow}>
                  <span>
                    <strong>{item.qualification}</strong> – {item.field} ({item.year_completed})
                    <br />{item.institution}
                  </span>

                  <div style={styles.actionGroup}>
                    <button type="button" onClick={() => editEducation(item)} style={styles.editButton}>
                      <Pencil size={15} /> Edit
                    </button>
                    <button type="button" onClick={() => deleteEducation(item.id)} style={styles.deleteButton}>
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
              ))}

              {!educationItems.length && <p style={styles.muted}>No education records found.</p>}
            </div>

            <div style={styles.adminSection}>
              <h3>{certificateId ? "Edit Certificate" : "Upload a Certificate"}</h3>

              <form id="admin-certificate-form" onSubmit={uploadCertificate} style={styles.form}>
                <label>Certificate title</label>
                <input value={certificateTitle} onChange={e => setCertificateTitle(e.target.value)} required style={styles.input} />

                <label>Issuing organization</label>
                <input value={organization} onChange={e => setOrganization(e.target.value)} required style={styles.input} />

                <label>Issue date</label>
                <input type="date" value={issueDate} onChange={e => setIssueDate(e.target.value)} style={styles.input} />

                <label>Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} style={styles.input} />

                <label>Certificate file (PDF or image){certificateId ? " – optional if keeping the existing file" : ""}</label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={e => setFile(e.target.files?.[0] || null)}
                  required={!certificateId}
                />

                <button disabled={uploading} style={styles.primaryButton}>
                  <Upload size={17} />
                  {uploading ? "Saving..." : certificateId ? "Update Certificate" : "Upload Certificate"}
                </button>

                {certificateId && (
                  <button type="button" onClick={clearCertificateForm} style={styles.secondaryButton}>
                    Cancel editing
                  </button>
                )}
              </form>

              <h4>Manage existing certificates</h4>
              <AdminCertificateList onDelete={deleteCertificate} onEdit={editCertificate} />
            </div>

            <button type="button" onClick={signOut} style={styles.secondaryButton}>
              <LogOut size={17} /> Sign out
            </button>
          </>
        )}

        {message && <p style={styles.message}>{message}</p>}
      </div>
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

  // Handles Supabase password-recovery events at the application level.
  const [recoveryRequested, setRecoveryRequested] = useState(false);

  useEffect(() => {
    if (!supabase) return;

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event) => {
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
      "publications",
      "certificates"
    ];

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

    nextData.education = (nextData.education || []).filter(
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

          <button
            style={styles.menuButton}
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>

          <nav style={{ ...styles.nav, ...(mobileMenu ? styles.navOpen : {}) }}>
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
              src={profile.photo}
              alt="Dr. Megbar Wondie Birhan"
              style={{
                width: 180,
                height: 180,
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

            <a href="#about" style={styles.heroButton}>
              Explore My Portfolio
            </a>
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
            <DataList rows={data.education} />

            <h3 style={styles.subheading}>Professional Experience</h3>
            <DataList rows={data.experience} />
          </div>
        </section>

        <section id="research" style={styles.section}>
          <SectionTitle icon={FolderOpen}>
            Research and Achievements
          </SectionTitle>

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

          {loading ? (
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

const styles = {
  page: {
    fontFamily: "'DM Sans', Arial, sans-serif",
    color: "#243449",
    background: "#fff",
    minHeight: "100vh"
  },
  header: {
    background: "#102b46",
    color: "#fff",
    position: "sticky",
    top: 0,
    zIndex: 10
  },
  headerInner: {
    maxWidth: 1180,
    margin: "auto",
    padding: "15px 22px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20
  },
  brand: {
    color: "#fff",
    textDecoration: "none",
    fontWeight: 700,
    fontSize: 16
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
    background: "none",
    color: "white",
    border: 0
  },
  adminButton: {
    display: "inline-flex",
    gap: 7,
    alignItems: "center",
    background: "#d5a64a",
    color: "#102b46",
    border: 0,
    borderRadius: 6,
    padding: "9px 13px",
    cursor: "pointer",
    fontWeight: 700
  },
  hero: {
    background: "linear-gradient(120deg,#102b46,#1b4968)",
    color: "#fff",
    padding: "90px 22px",
    textAlign: "center"
  },
  heroContent: {
    maxWidth: 850,
    margin: "auto"
  },
  eyebrow: {
    color: "#e4bd70",
    letterSpacing: 3,
    fontSize: 13,
    fontWeight: 700
  },
  heroButton: {
    display: "inline-block",
    marginTop: 25,
    padding: "13px 22px",
    background: "#d5a64a",
    color: "#102b46",
    textDecoration: "none",
    borderRadius: 5,
    fontWeight: 700
  },
  section: {
    maxWidth: 1050,
    margin: "auto",
    padding: "65px 22px"
  },
  sectionAlt: {
    background: "#f3f6f9"
  },
  sectionTitle: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    color: "#123957",
    fontSize: 27,
    margin: "0 0 28px",
    fontFamily: "'Playfair Display', Georgia, serif"
  },
  intro: {
    fontSize: 18,
    lineHeight: 1.9,
    maxWidth: 900
  },
  subheading: {
    color: "#173e5d",
    marginTop: 32
  },
  tags: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10
  },
  tag: {
    background: "#e8eff5",
    color: "#173e5d",
    padding: "9px 13px",
    borderRadius: 20,
    fontSize: 14
  },
  links: {
    display: "flex",
    flexWrap: "wrap",
    gap: 20,
    marginTop: 25
  },
  dataGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
    gap: 16
  },
  dataCard: {
    background: "#fff",
    border: "1px solid #e1e7ed",
    borderRadius: 8,
    padding: 18,
    boxShadow: "0 3px 12px #102b4610"
  },
  dataLine: {
    lineHeight: 1.6,
    textTransform: "none"
  },
  muted: {
    color: "#718096",
    lineHeight: 1.7
  },
  footer: {
    background: "#102b46",
    color: "#fff",
    textAlign: "center",
    padding: 30,
    lineHeight: 1.7
  },
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 30,
    background: "#071827bb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16
  },
  modal: {
    position: "relative",
    background: "#fff",
    borderRadius: 12,
    padding: 28,
    width: "min(700px,100%)",
    maxHeight: "90vh",
    overflowY: "auto"
  },
  closeButton: {
    position: "absolute",
    right: 15,
    top: 15,
    border: 0,
    background: "transparent",
    cursor: "pointer"
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    marginTop: 20
  },
  input: {
    border: "1px solid #cbd5e0",
    borderRadius: 6,
    padding: 11,
    font: "inherit",
    width: "100%",
    boxSizing: "border-box"
  },
  primaryButton: {
    display: "inline-flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    background: "#123957",
    color: "#fff",
    border: 0,
    borderRadius: 6,
    padding: 12,
    cursor: "pointer",
    fontWeight: 700
  },
  secondaryButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    background: "#e8eff5",
    color: "#123957",
    border: 0,
    borderRadius: 6,
    padding: 11,
    cursor: "pointer",
    marginTop: 10
  },
  textButton: {
    background: "transparent",
    border: 0,
    color: "#17618b",
    textDecoration: "underline",
    cursor: "pointer",
    marginTop: 15,
    padding: 5
  },
  editButton: {
    display: "inline-flex",
    gap: 5,
    alignItems: "center",
    background: "#e8eff5",
    color: "#123957",
    border: 0,
    padding: 8,
    borderRadius: 5,
    cursor: "pointer"
  },
  deleteButton: {
    display: "inline-flex",
    gap: 5,
    alignItems: "center",
    background: "#fff0f0",
    color: "#a12626",
    border: 0,
    padding: 8,
    borderRadius: 5,
    cursor: "pointer"
  },
  actionGroup: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6
  },
  adminSection: {
    borderTop: "1px solid #e1e7ed",
    marginTop: 24,
    paddingTop: 12
  },
  adminRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: 10,
    borderBottom: "1px solid #eee"
  },
  message: {
    background: "#f0f4f8",
    padding: 12,
    borderRadius: 6,
    marginTop: 15,
    lineHeight: 1.5
  },
  errorBox: {
    maxWidth: 1050,
    margin: "20px auto",
    padding: 20,
    background: "#fff1f0",
    color: "#8b2727",
    borderRadius: 8
  }
};
