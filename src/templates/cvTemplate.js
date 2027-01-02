
const escapeHtml = (value = "") => {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const normalizeUrl = (value = "") => {
  if (!value) return "";

  const url = /^https?:\/\//i.test(value)
    ? value
    : `https://${value}`;

  try {
    const parsed = new URL(url);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return "";
    }

    return parsed.href;
  } catch {
    return "";
  }
};

const renderDescriptions = (descriptions = []) => {
  if (!Array.isArray(descriptions)) {
    descriptions = [descriptions];
  }

  return descriptions
    .filter(Boolean)
    .map(
      (item) => `<li>${escapeHtml(item)}</li>`
    )
    .join("");
};

const renderSkills = (skills = []) => {
  if (!Array.isArray(skills) || skills.length === 0) {
    return "";
  }

  return `
    <section>
      <h2>Technical Skills</h2>
      ${skills.map((skill) => `
        <div class="skill-group">
          <strong>${escapeHtml(skill.category)}:</strong>
          <span>${escapeHtml(
            Array.isArray(skill.items)
              ? skill.items.join(", ")
              : ""
          )}</span>
        </div>
      `).join("")}
    </section>
  `;
};

const renderProjects = (projects = []) => {
  if (!Array.isArray(projects) || projects.length === 0) {
    return "";
  }

  return `
    <section>
      <h2>Projects</h2>
      ${projects.map((project) => {
        const projectUrl = normalizeUrl(project.projectLink);

        return `
          <div class="entry">
            <div class="entry-heading">
              <strong>${escapeHtml(project.projectName)}</strong>
              ${projectUrl
                ? `<a href="${escapeHtml(projectUrl)}">${escapeHtml(project.projectLink)}</a>`
                : ""
              }
            </div>

            ${Array.isArray(project.technologies) && project.technologies.length
              ? `<p class="technologies">${escapeHtml(project.technologies.join(" | "))}</p>`
              : ""
            }

            <ul>
              ${renderDescriptions(project.description)}
            </ul>
          </div>
        `;
      }).join("")}
    </section>
  `;
};

const renderExperience = (experience = []) => {
  if (!Array.isArray(experience) || experience.length === 0) {
    return "";
  }

  return `
    <section>
      <h2>Work Experience</h2>
      ${experience.map((job) => `
        <div class="entry">
          <div class="entry-heading">
            <strong>${escapeHtml(job.jobTitle || job.position || job.title)}</strong>
            <span>${escapeHtml(job.duration)}</span>
          </div>

          <p class="subheading">
            ${escapeHtml(job.company)}
          </p>

          <ul>
            ${renderDescriptions(job.description || job.responsibilities)}
          </ul>
        </div>
      `).join("")}
    </section>
  `;
};

const renderEducation = (education = []) => {
  if (!Array.isArray(education) || education.length === 0) {
    return "";
  }

  return `
    <section>
      <h2>Education</h2>
      ${education.map((item) => `
        <div class="entry">
          <div class="entry-heading">
            <strong>${escapeHtml(item.degree)}</strong>
            <span>${escapeHtml(item.duration)}</span>
          </div>

          <p class="subheading">
            ${escapeHtml(item.institution)}
          </p>

          ${item.grade
            ? `<p class="detail">${escapeHtml(item.grade)}</p>`
            : ""
          }
        </div>
      `).join("")}
    </section>
  `;
};

const renderCertifications = (certifications = []) => {
  if (!Array.isArray(certifications) || certifications.length === 0) {
    return "";
  }

  return `
    <section>
      <h2>Certifications</h2>
      ${certifications.map((cert) => `
        <div class="entry">
          <strong>${escapeHtml(
            typeof cert === "string"
              ? cert
              : cert.name || cert.title
          )}</strong>
          ${typeof cert === "object" && cert.issuer
            ? `<span> — ${escapeHtml(cert.issuer)}</span>`
            : ""
          }
        </div>
      `).join("")}
    </section>
  `;
};

const cvTemplate = (cv) => {
  if (!cv || !cv.success || !cv.contactInformation) {
    throw new Error("Invalid tailored CV data.");
  }

  const contact = cv.contactInformation;

  const contactItems = [
    contact.email
      ? `<a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a>`
      : "",
    contact.phone
      ? `<a href="tel:${escapeHtml(contact.phone)}">${escapeHtml(contact.phone)}</a>`
      : "",
    contact.location
      ? `<span>${escapeHtml(contact.location)}</span>`
      : "",
    contact.linkedin
      ? `<a href="${escapeHtml(normalizeUrl(contact.linkedin))}">LinkedIn</a>`
      : "",
    contact.github
      ? `<a href="${escapeHtml(normalizeUrl(contact.github))}">GitHub</a>`
      : "",
    contact.portfolio
      ? `<a href="${escapeHtml(normalizeUrl(contact.portfolio))}">Portfolio</a>`
      : "",
  ].filter(Boolean);

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />

      <meta name="viewport" content="width=device-width, initial-scale=1.0" />

      <title>${escapeHtml(contact.fullName)} - Resume</title>

      <style>
        @page {
          size: A4;
          margin: 16mm 17mm;
        }

        * {
          box-sizing: border-box;
        }

        body {
          font-family: Arial, Helvetica, sans-serif;
          color: #222;
          font-size: 10pt;
          line-height: 1.5;
          margin: 0;
          background: white;
        }

        .header {
          text-align: center;
          margin-bottom: 18px;
        }

        .header h1 {
          font-size: 25pt;
          margin: 0 0 3px;
          letter-spacing: 1px;
          color: #172554;
        }

        .job-title {
          font-size: 12pt;
          font-weight: bold;
          color: #475569;
          margin: 0 0 8px;
        }

        .contact {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 5px 12px;
          font-size: 9pt;
        }

        a {
          color: #2563eb;
          text-decoration: none;
        }

        section {
          margin-top: 15px;
        }

        h2 {
          font-size: 12pt;
          color: #172554;
          text-transform: uppercase;
          border-bottom: 1.5px solid #334155;
          padding-bottom: 4px;
          margin: 0 0 9px;
          letter-spacing: 0.5px;
        }

        p {
          margin: 3px 0;
        }

        .summary {
          text-align: justify;
        }

        .skill-group {
          margin-bottom: 5px;
        }

        .entry {
          margin-bottom: 11px;
          break-inside: avoid;
        }

        .entry-heading {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: baseline;
        }

        .entry-heading strong {
          color: #1e293b;
        }

        .entry-heading span {
          font-size: 9pt;
          color: #475569;
        }

        .subheading {
          font-weight: 600;
          color: #475569;
        }

        .technologies,
        .detail {
          font-size: 9pt;
          color: #475569;
        }

        ul {
          padding-left: 18px;
          margin: 5px 0 0;
        }

        li {
          margin-bottom: 3px;
          text-align: justify;
        }

        @media print {
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          a {
            color: #2563eb;
          }

          section,
          .entry {
            break-inside: avoid;
          }
        }
      </style>
    </head>

    <body>
      <header class="header">
        <h1>${escapeHtml(contact.fullName)}</h1>

        ${cv.targetJobTitle
          ? `<p class="job-title">${escapeHtml(cv.targetJobTitle)}</p>`
          : ""
        }

        <div class="contact">
          ${contactItems.join('<span>|</span>')}
        </div>
      </header>

      ${cv.professionalSummary
        ? `
          <section>
            <h2>Professional Summary</h2>
            <p class="summary">
              ${escapeHtml(cv.professionalSummary)}
            </p>
          </section>
        `
        : ""
      }

      ${renderSkills(cv.skills)}
      ${renderProjects(cv.projects)}
      ${renderExperience(cv.workExperience)}
      ${renderEducation(cv.education)}
      ${renderCertifications(cv.certifications)}
    </body>
    </html>
  `;
};

export default cvTemplate;
