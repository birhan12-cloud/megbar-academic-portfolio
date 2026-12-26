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

    nextData.certificates = (nextData.certificates || []).filter(
      item => item.is_public !== false
    );

    nextData.education = (nextData.education || []).filter(
      item => item.is_public !== false
    );

    nextData.conferences = (nextData.conferences || []).filter(
      item => item.is_public !== false
    );

    nextData.research_grants = (nextData.research_grants || []).filter(
      item => item.is_public !== false
    );

    nextData.awards = (nextData.awards || []).filter(
      item => item.is_public !== false
    );

    nextData.supervision = (nextData.supervision || []).filter(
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
            aria-label="Toggle navigation"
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
            <>
              <div style={styles.dataGrid}>
                {data.supervision.map((item, index) => (
                  <article key={item.id ?? index} style={styles.dataCard}>
                    <h3 style={{ color: "#123957", marginTop: 0 }}>
                      {item.student_name}
                    </h3>
                    {item.degree && (
                      <p><strong>Degree:</strong> {item.degree}</p>
                    )}
                    {item.thesis_title && (
                      <p><strong>Thesis Title:</strong> {item.thesis_title}</p>
                    )}
                    {item.institution && (
                      <p><strong>Institution:</strong> {item.institution}</p>
                    )}
                    {item.role && (
                      <p><strong>Role:</strong> {item.role}</p>
                    )}
                    {item.completion_year && (
                      <p><strong>Year:</strong> {item.completion_year}</p>
                    )}
                    {item.publication_status && (
                      <p><strong>Status:</strong> {item.publication_status}</p>
                    )}
                  </article>
                ))}
              </div>
              {!data.supervision.length && (
                <p style={styles.muted}>
                  Supervision information will be displayed here when published.
                </p>
              )}
            </>
          )}

          <h3 style={styles.subheading}>Conferences and Presentations</h3>

          {loading ? (
            <p style={styles.muted}>Loading conference information...</p>
          ) : (
            <>
              <div style={styles.dataGrid}>
                {data.conferences.map((item, index) => (
                  <article
                    key={item.id ?? index}
                    style={styles.dataCard}
                  >
                    <h3 style={{ color: "#123957", marginTop: 0 }}>
                      {item.presentation_type || "Conference Certificate Archive"}
                    </h3>

                    {item.location && (
                      <p>
                        <strong>Location:</strong> {item.location}
                      </p>
                    )}

                    {item.conference_date && (
                      <p>
                        <strong>Date:</strong> {item.conference_date}
                      </p>
                    )}

                    {item.description && (
                      <p style={{ lineHeight: 1.7 }}>
                        {item.description}
                      </p>
                    )}

                    {item.certificate_zip_url && (
                      <a
                        href={item.certificate_zip_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 9,
                          marginTop: 15,
                          padding: "12px 18px",
                          background: "#123957",
                          color: "#ffffff",
                          borderRadius: 6,
                          textDecoration: "none",
                          fontWeight: 700
                        }}
                      >
                        <Award size={18} />
                        Download All Conference Certificates
                      </a>
                    )}
                  </article>
                ))}
              </div>

              {!data.conferences.length && (
                <p style={styles.muted}>
                  Conference information will be displayed here when published.
                </p>
              )}
            </>
          )}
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
